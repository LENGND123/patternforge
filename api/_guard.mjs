import { createClient } from '@supabase/supabase-js';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://patternforge-gilt.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
];

const limiters = new Map();
const fallbackWindows = new Map();
const memoryCache = new Map();
let sharedRedisClient = null;

function getRedisClient() {
  const hasRedisEnv = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
  if (!hasRedisEnv) return null;
  if (!sharedRedisClient) {
    sharedRedisClient = Redis.fromEnv();
  }
  return sharedRedisClient;
}

function getAllowedOrigins(req) {
  const allowed = new Set(DEFAULT_ALLOWED_ORIGINS);
  const envOrigins = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const o of envOrigins) allowed.add(o);

  if (process.env.VERCEL_URL) {
    allowed.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_BRANCH_URL) {
    allowed.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowed.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  const host = typeof req?.headers?.host === 'string' ? req.headers.host : '';
  if (host) {
    allowed.add(`https://${host}`);
    if (host.startsWith('localhost:') || host.startsWith('127.0.0.1:')) {
      allowed.add(`http://${host}`);
    }
  }
  return allowed;
}

export function isOriginAllowed(originHeader, req) {
  if (typeof originHeader !== 'string' || !originHeader.trim()) {
    return false;
  }
  const normalized = originHeader.trim().replace(/\/+$/, '');
  const allowed = getAllowedOrigins(req);
  if (allowed.has(normalized)) {
    return true;
  }
  return false;
}

export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return String(raw ?? 'anon').split(',')[0].trim() || 'anon';
}

function getOrCreateLimiter(prefix, maxRequests = 20) {
  const redis = getRedisClient();
  if (!redis) return null;

  const key = `${prefix}:${maxRequests}`;
  if (!limiters.has(key)) {
    limiters.set(
      key,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(maxRequests, '1 m'),
        prefix: `pf:${prefix}`,
      }),
    );
  }
  return limiters.get(key);
}

function checkFallbackMemoryRateLimit(key, maxRequests = 20, windowMs = 60_000) {
  const now = Date.now();
  const list = (fallbackWindows.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxRequests) {
    fallbackWindows.set(key, list);
    return false;
  }
  list.push(now);
  fallbackWindows.set(key, list);
  return true;
}

export async function enforcePostOriginAndRateLimit(
  req,
  res,
  { prefix = 'api', maxPerMin = 20 } = {},
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return false;
  }

  const origin = req.headers?.origin;
  if (!isOriginAllowed(origin, req)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', String(origin));
  res.setHeader('Vary', 'Origin');

  const ip = getClientIp(req);
  const limiter = getOrCreateLimiter(prefix ?? 'api', maxPerMin);
  if (limiter) {
    try {
      const { success } = await limiter.limit(ip);
      if (!success) {
        res.status(429).json({ error: 'Too many requests, slow down.' });
        return false;
      }
      return true;
    } catch {
      // Fall back to per-instance sliding window if Upstash is temporarily unreachable
    }
  }
  const ok = checkFallbackMemoryRateLimit(`${prefix ?? 'api'}:${ip}`, maxPerMin);
  if (!ok) {
    res.status(429).json({ error: 'Too many requests, slow down.' });
    return false;
  }

  return true;
}

export async function verifyOptionalSupabaseBearer(req) {
  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return { configured: false, userId: null };
  }

  const authHeader = req.headers?.authorization;
  const token =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

  if (!token) {
    return { configured: true, userId: null };
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return { configured: true, userId: null };
    }
    return { configured: true, userId: data.user.id };
  } catch {
    return { configured: true, userId: null };
  }
}

export async function getCachedJudgeResult(cacheKey) {
  const fullKey = `pf:judge:${cacheKey}`;
  const redis = getRedisClient();
  if (redis) {
    try {
      const hit = await redis.get(fullKey);
      if (hit && typeof hit === 'object') return hit;
      if (typeof hit === 'string') return JSON.parse(hit);
    } catch {
      // fall through to memory cache
    }
  }

  const mem = memoryCache.get(fullKey);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.value;
  }
  if (mem) memoryCache.delete(fullKey);
  return null;
}

export async function setCachedJudgeResult(cacheKey, value, ttlSec = 600) {
  const fullKey = `pf:judge:${cacheKey}`;
  if (memoryCache.size >= 250) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(fullKey, {
    value,
    expiresAt: Date.now() + ttlSec * 1000,
  });

  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.set(fullKey, JSON.stringify(value), { ex: ttlSec });
    } catch {
      // non-fatal cache write failure
    }
  }
}

export async function recordVerifiedSubmissionToSupabase({
  req,
  problemId,
  patternId,
  language,
  passed,
  passedCases,
  totalCases,
  runtimeMs,
  xpReward,
}) {
  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return { synced: false };
  }

  const auth = await verifyOptionalSupabaseBearer(req);
  if (!auth.userId) {
    return { synced: false };
  }

  try {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await admin.rpc('record_submission', {
      p_user_id: auth.userId,
      p_problem_id: problemId,
      p_pattern_id: patternId,
      p_language: language,
      p_passed: passed,
      p_passed_cases: passedCases,
      p_total_cases: totalCases,
      p_runtime_ms: runtimeMs,
      p_xp_reward: xpReward,
    });
    if (error) {
      return { synced: false, error: error.message };
    }
    return { synced: true, ...(data ?? {}) };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'RPC failed',
    };
  }
}
