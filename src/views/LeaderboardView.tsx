import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { LEADERBOARD_ALL_TIME, LEADERBOARD_WEEK } from '../data/patternForgeData';
import {
  addFriendByUsername,
  fetchCloudLeaderboard,
  isSupabaseConfigured,
} from '../lib/supabase';
import type { ExplanationLang, LeaderboardEntry, UserProfile } from '../types';
import { getUiCopy } from '../utils/hinglish';

interface LeaderboardViewProps {
  userSolvedCount: number;
  userStreakDays: number;
  userXp: number;
  explanationLang: ExplanationLang;
  userProfile: UserProfile | null;
  onOpenAuth: () => void;
}

type ScopeFilter = 'week' | 'all_time' | 'friends';

export function LeaderboardView({
  userSolvedCount,
  userStreakDays,
  userXp,
  explanationLang,
  userProfile,
  onOpenAuth,
}: LeaderboardViewProps) {
  const copy = getUiCopy(explanationLang);
  const [scope, setScope] = useState<ScopeFilter>('week');
  const [cloudEntries, setCloudEntries] = useState<LeaderboardEntry[] | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [friendHandle, setFriendHandle] = useState('');
  const [friendStatus, setFriendStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const loadCloud = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCloudEntries(null);
      return;
    }
    setLoadingCloud(true);
    try {
      const res = await fetchCloudLeaderboard(scope, userProfile?.id);
      if (res && res.entries.length > 0) {
        setCloudEntries(res.entries);
      } else if (scope === 'friends' && res && userProfile) {
        setCloudEntries(res.entries);
      } else {
        setCloudEntries(null);
      }
    } finally {
      setLoadingCloud(false);
    }
  }, [scope, userProfile]);

  useEffect(() => {
    void loadCloud();
  }, [loadCloud]);

  const handleAddFriend = async (e: FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onOpenAuth();
      return;
    }
    const result = await addFriendByUsername(userProfile.id, friendHandle);
    setFriendStatus({ ok: result.ok, text: result.message });
    if (result.ok) {
      setFriendHandle('');
      await loadCloud();
    }
  };

  const fallbackRaw: LeaderboardEntry[] =
    scope === 'all_time' ? LEADERBOARD_ALL_TIME : LEADERBOARD_WEEK;

  const fallbackSynced = fallbackRaw
    .map((entry) =>
      entry.isYou
        ? {
            ...entry,
            name: userProfile?.displayName || `${entry.name}`,
            solved: userSolvedCount,
            streakDays: userStreakDays,
            xp: userXp,
          }
        : entry,
    )
    .filter((entry) => (scope === 'friends' ? entry.isFriend : true))
    .sort((a, b) => b.xp - a.xp)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  const usingLiveCloud = Boolean(cloudEntries && (scope !== 'friends' || userProfile));
  const syncedEntries = usingLiveCloud && cloudEntries ? cloudEntries : fallbackSynced;

  const first = syncedEntries[0];
  const second = syncedEntries[1];
  const third = syncedEntries[2];
  const rest = syncedEntries.slice(3);

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1000px] flex-col gap-6 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[12px] font-medium leading-4 tracking-[0.12em] text-[#00F0FF]">
              RANKINGS · LIVE WEEKLY &amp; ALL-TIME
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.08em] ${
                usingLiveCloud
                  ? 'border-[#38E58D55] bg-[#38E58D14] text-[#38E58D]'
                  : 'border-[#FFFFFF17] bg-[#FFFFFF08] text-[#9A9AB5]'
              }`}
            >
              {loadingCloud
                ? 'SYNCING...'
                : usingLiveCloud
                  ? 'LIVE SUPABASE'
                  : scope === 'friends'
                    ? 'SIMULATED FRIENDS (DEMO)'
                    : 'SIMULATED DEMO'}
            </span>
          </div>
          <h1 className="text-[44px] font-bold leading-[48px] tracking-[-0.03em] text-[#F2F2FA]">
            Leaderboard
          </h1>
          <p className="text-[16px] leading-6 text-[#9A9AB5]">{copy.leaderboardSubtitle}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          {(
            [
              { id: 'week', label: 'This week' },
              { id: 'all_time', label: 'All time' },
              { id: 'friends', label: 'Friends' },
            ] as const
          ).map((pill) => {
            const active = scope === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setScope(pill.id)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 font-sans text-[13px] leading-4 transition-colors ${
                  active
                    ? 'bg-[#00F0FF] font-semibold text-[#07070D]'
                    : 'border border-[#FFFFFF17] font-medium text-[#9A9AB5] hover:text-[#F2F2FA]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Friends Add / Sign-in Prompt */}
      {scope === 'friends' && (
        <div className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#FFFFFF17] bg-[#FFFFFF08] px-5 py-3.5 sm:flex-row sm:items-center">
          {userProfile && isSupabaseConfigured ? (
            <form onSubmit={handleAddFriend} className="flex w-full flex-wrap items-center gap-2.5">
              <span className="font-mono text-[12px] text-[#9A9AB5]">Add friend by @handle:</span>
              <input
                type="text"
                value={friendHandle}
                onChange={(e) => setFriendHandle(e.target.value)}
                placeholder="@aditya_dev"
                className="min-w-[180px] flex-1 rounded-full border border-[#FFFFFF1F] bg-[#07070D] px-3.5 py-1.5 font-mono text-[12px] text-[#F2F2FA] outline-none focus:border-[#00F0FF]"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#00F0FF] px-4 py-1.5 font-sans text-[12px] font-semibold text-[#07070D]"
              >
                Add Friend
              </button>
              {friendStatus && (
                <span
                  className={`font-mono text-[11px] ${
                    friendStatus.ok ? 'text-[#38E58D]' : 'text-[#FF6B7A]'
                  }`}
                >
                  {friendStatus.text}
                </span>
              )}
            </form>
          ) : (
            <>
              <span className="text-[13px] text-[#9A9AB5]">
                {isSupabaseConfigured
                  ? 'Sign in to add real friends and compare weekly streaks.'
                  : 'Showing demo friends locally. Connect Supabase env vars to compete with real accounts.'}
              </span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="shrink-0 cursor-pointer rounded-full border border-[#00F0FF66] bg-[#00F0FF14] px-4 py-1.5 font-mono text-[12px] font-semibold text-[#00F0FF]"
              >
                {isSupabaseConfigured ? 'Sign in' : 'Cloud Setup Info'}
              </button>
            </>
          )}
        </div>
      )}

      {/* Podium */}
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
        {/* Rank 2 */}
        {second && (
          <div className="order-2 flex flex-col items-center gap-1.5 rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-5 py-[22px] md:order-1">
            <span className="font-mono text-[13px] font-bold leading-4 text-[#9A9AB5]">
              #2
            </span>
            <div
              style={{
                backgroundImage:
                  second.avatarGradient ?? 'linear-gradient(135deg, #9A9AB5 0%, #3A3A52 100%)',
              }}
              className="h-12 w-12 shrink-0 rounded-full"
            />
            <span className="text-[17px] font-semibold leading-[22px] text-[#F2F2FA]">
              {second.name}
            </span>
            <span className="font-mono text-[22px] font-bold leading-7 text-[#F2F2FA]">
              {second.xp.toLocaleString('en-US')} XP
            </span>
            <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
              {second.streakDays} day streak
            </span>
          </div>
        )}

        {/* Rank 1 */}
        {first && (
          <div className="order-1 flex flex-col items-center gap-2 rounded-[20px] border border-[#00F0FF73] bg-[#00F0FF0F] px-5 py-[30px] shadow-[0_0_36px_#00F0FF2E] md:order-2">
            <span className="font-mono text-[13px] font-bold leading-4 text-[#00F0FF]">
              #1
            </span>
            <div
              style={{
                backgroundImage:
                  first.avatarGradient ?? 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)',
              }}
              className="h-[60px] w-[60px] shrink-0 rounded-full"
            />
            <span className="text-[20px] font-bold leading-6 text-[#F2F2FA]">
              {first.name}
            </span>
            <span className="font-mono text-[28px] font-bold leading-[34px] text-[#00F0FF]">
              {first.xp.toLocaleString('en-US')} XP
            </span>
            <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
              {first.streakDays} day streak
            </span>
          </div>
        )}

        {/* Rank 3 */}
        {third && (
          <div className="order-3 flex flex-col items-center gap-1.5 rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-5 py-[22px]">
            <span className="font-mono text-[13px] font-bold leading-4 text-[#FFB020]">
              #3
            </span>
            <div
              style={{
                backgroundImage:
                  third.avatarGradient ?? 'linear-gradient(135deg, #FFB020 0%, #6B3A10 100%)',
              }}
              className="h-12 w-12 shrink-0 rounded-full"
            />
            <span className="text-[17px] font-semibold leading-[22px] text-[#F2F2FA]">
              {third.name}
            </span>
            <span className="font-mono text-[22px] font-bold leading-7 text-[#F2F2FA]">
              {third.xp.toLocaleString('en-US')} XP
            </span>
            <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
              {third.streakDays} day streak
            </span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="flex flex-col rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[22px] py-2">
        <div className="flex items-center gap-4 py-3 font-mono text-[11px] leading-[14px] tracking-[0.1em] text-[#9A9AB5]">
          <div className="w-[40px] shrink-0">RANK</div>
          <div className="min-w-0 flex-1">NAME</div>
          <div className="w-[90px] shrink-0 text-right">SOLVED</div>
          <div className="w-[90px] shrink-0 text-right">STREAK</div>
          <div className="w-[100px] shrink-0 text-right">XP</div>
        </div>

        {rest.map((row, idx) => {
          const prevWasYou = idx > 0 && rest[idx - 1]?.isYou;
          if (row.isYou) {
            return (
              <div
                key={row.name}
                className="-mx-3 my-1 flex items-center gap-4 rounded-[12px] border border-[#00F0FF59] bg-[#00F0FF14] p-3"
              >
                <div className="w-[40px] shrink-0 font-mono text-[14px] font-bold leading-[18px] text-[#00F0FF]">
                  {row.rank}
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="pf-brand-mark h-8 w-8 shrink-0 rounded-full" />
                  <span className="truncate text-[15px] font-semibold leading-[18px] text-[#F2F2FA]">
                    {row.name}
                  </span>
                </div>
                <div className="w-[90px] shrink-0 text-right font-mono text-[14px] leading-[18px] text-[#F2F2FA]">
                  {row.solved}
                </div>
                <div className="w-[90px] shrink-0 text-right font-mono text-[14px] leading-[18px] text-[#F2F2FA]">
                  {row.streakDays}d
                </div>
                <div className="w-[100px] shrink-0 text-right font-mono text-[14px] font-bold leading-[18px] text-[#00F0FF]">
                  {row.xp.toLocaleString('en-US')}
                </div>
              </div>
            );
          }

          return (
            <div
              key={row.name}
              className={`flex items-center gap-4 py-3 ${
                prevWasYou ? '' : 'border-t border-[#FFFFFF17]'
              }`}
            >
              <div className="w-[40px] shrink-0 font-mono text-[14px] font-bold leading-[18px] text-[#9A9AB5]">
                {row.rank}
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="h-8 w-8 shrink-0 rounded-full bg-[#FFFFFF1F]" />
                <span className="truncate text-[15px] leading-[18px] text-[#F2F2FA]">
                  {row.name}
                </span>
              </div>
              <div className="w-[90px] shrink-0 text-right font-mono text-[14px] leading-[18px] text-[#F2F2FA]">
                {row.solved}
              </div>
              <div className="w-[90px] shrink-0 text-right font-mono text-[14px] leading-[18px] text-[#F2F2FA]">
                {row.streakDays}d
              </div>
              <div className="w-[100px] shrink-0 text-right font-mono text-[14px] font-bold leading-[18px] text-[#F2F2FA]">
                {row.xp.toLocaleString('en-US')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
