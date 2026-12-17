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
  const hasRedisEnv = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
  if (!hasRedisEnv) return null;

  const key = `${prefix}:${maxRequests}`;
  if (!limiters.has(key)) {
    limiters.set(
      key,
      new Ratelimit({
        redis: Redis.fromEnv(),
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
