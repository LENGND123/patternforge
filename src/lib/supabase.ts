import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { LeaderboardEntry, SupportedLanguage, UserProfile } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export interface CloudUserState {
  profile: UserProfile;
  solvedIds: string[];
  codeByKey: Record<string, string>;
}

function mapProfileRow(row: {
  id: string;
  username: string;
  display_name: string;
  avatar_gradient: string;
  xp: number;
  weekly_xp: number;
  solved_count: number;
  streak_days: number;
  hints_used: number;
}, email?: string): UserProfile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    email,
    avatarGradient: row.avatar_gradient,
    xp: row.xp,
    weeklyXp: row.weekly_xp,
    solvedCount: row.solved_count,
    streakDays: row.streak_days,
    hintsUsed: row.hints_used,
  };
}

export async function fetchUserCloudState(
  userId: string,
  email?: string,
): Promise<CloudUserState | null> {
  if (!supabase) return null;

  const [profileRes, progressRes, codeRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, username, display_name, avatar_gradient, xp, weekly_xp, solved_count, streak_days, hints_used')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('user_progress')
      .select('problem_id, status')
      .eq('user_id', userId),
    supabase
      .from('user_code')
      .select('problem_id, language, code')
      .eq('user_id', userId),
  ]);

  if (profileRes.error || !profileRes.data) {
    return null;
  }

  const solvedIds = (progressRes.data ?? [])
    .filter((r) => r.status === 'solved')
    .map((r) => String(r.problem_id));

  const codeByKey: Record<string, string> = {};
  for (const row of codeRes.data ?? []) {
    codeByKey[`${row.problem_id}:${row.language}`] = String(row.code);
  }

  return {
    profile: mapProfileRow(profileRes.data, email),
    solvedIds,
    codeByKey,
  };
}

export async function syncProblemProgress(params: {
  userId: string;
  problemId: string;
  patternId: string;
  xpAwarded: number;
  newXp: number;
  newWeeklyXp: number;
  newSolvedCount: number;
}): Promise<void> {
  if (!supabase) return;
  const nowIso = new Date().toISOString();

  await Promise.all([
    supabase.from('user_progress').upsert(
      {
        user_id: params.userId,
        problem_id: params.problemId,
        pattern_id: params.patternId,
        status: 'solved',
        xp_awarded: params.xpAwarded,
        solved_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,problem_id' },
    ),
    supabase
      .from('profiles')
      .update({
        xp: params.newXp,
        weekly_xp: params.newWeeklyXp,
        solved_count: params.newSolvedCount,
        updated_at: nowIso,
      })
      .eq('id', params.userId),
  ]);
}

export async function syncHintsUsed(userId: string, hintsUsed: number): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('profiles')
    .update({ hints_used: hintsUsed, updated_at: new Date().toISOString() })
    .eq('id', userId);
}

export async function syncUserCode(
  userId: string,
  problemId: string,
  language: SupportedLanguage,
  code: string,
): Promise<void> {
  if (!supabase) return;
  await supabase.from('user_code').upsert(
    {
      user_id: userId,
      problem_id: problemId,
      language,
      code,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,problem_id,language' },
  );
}

export async function recordSubmission(params: {
  userId: string;
  problemId: string;
  language: SupportedLanguage;
  verdict: 'accepted' | 'wrong_answer' | 'tle' | 'runtime_error';
  passedCases: number;
  totalCases: number;
  runtimeMs: number;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('submissions').insert({
    user_id: params.userId,
    problem_id: params.problemId,
    language: params.language,
    verdict: params.verdict,
    passed_cases: params.passedCases,
    total_cases: params.totalCases,
    runtime_ms: params.runtimeMs,
  });
}

export async function fetchCloudLeaderboard(
  scope: 'week' | 'all_time' | 'friends',
  currentUserId?: string,
): Promise<{ entries: LeaderboardEntry[]; friendIds: string[] } | null> {
  if (!supabase) return null;

  let friendIds: string[] = [];
  if (currentUserId) {
    const { data: fRows } = await supabase
      .from('friendships')
      .select('friend_id')
      .eq('user_id', currentUserId);
    friendIds = (fRows ?? []).map((r) => String(r.friend_id));
  }

  const orderCol = scope === 'all_time' ? 'xp' : 'weekly_xp';
  let query = supabase
    .from('profiles')
    .select('id, username, display_name, avatar_gradient, xp, weekly_xp, solved_count, streak_days')
    .order(orderCol, { ascending: false })
    .limit(50);

  if (scope === 'friends' && currentUserId) {
    const ids = Array.from(new Set([currentUserId, ...friendIds]));
    query = query.in('id', ids);
  }

  const { data, error } = await query;
  if (error || !data) return null;

  const entries: LeaderboardEntry[] = data.map((row, idx) => ({
    id: String(row.id),
    rank: idx + 1,
    name: String(row.display_name || row.username),
    username: String(row.username),
    solved: Number(row.solved_count ?? 0),
    streakDays: Number(row.streak_days ?? 1),
    xp: scope === 'all_time' ? Number(row.xp ?? 0) : Number(row.weekly_xp ?? 0),
    isYou: Boolean(currentUserId && row.id === currentUserId),
    isFriend: Boolean(
      currentUserId && (row.id === currentUserId || friendIds.includes(String(row.id))),
    ),
    avatarGradient: String(row.avatar_gradient),
  }));

  return { entries, friendIds };
}

export async function addFriendByUsername(
  currentUserId: string,
  username: string,
): Promise<{ ok: boolean; message: string }> {
  if (!supabase) {
    return { ok: false, message: 'Connect Supabase env vars to add real friends.' };
  }
  const normalized = username.trim().toLowerCase().replace(/^@/, '');
  if (!normalized) {
    return { ok: false, message: 'Enter a username.' };
  }

  const { data: target, error: lookupError } = await supabase
    .from('profiles')
    .select('id, username, display_name')
    .ilike('username', normalized)
    .maybeSingle();

  if (lookupError || !target) {
    return { ok: false, message: `No PatternForge user found with handle "@${normalized}".` };
  }
  if (target.id === currentUserId) {
    return { ok: false, message: 'You are already included on your Friends board.' };
  }

  const { error: insertError } = await supabase.from('friendships').insert({
    user_id: currentUserId,
    friend_id: target.id,
  });

  if (insertError) {
    if (insertError.code === '23505') {
      return { ok: false, message: `${target.display_name} is already in your Friends list.` };
    }
    return { ok: false, message: insertError.message };
  }

  return { ok: true, message: `Added ${target.display_name} (@${target.username}) to Friends!` };
}
