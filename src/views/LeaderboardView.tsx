import { useState } from 'react';
import { LEADERBOARD_ALL_TIME, LEADERBOARD_WEEK } from '../data/patternForgeData';
import type { LeaderboardEntry } from '../types';

interface LeaderboardViewProps {
  userSolvedCount: number;
  userStreakDays: number;
  userXp: number;
}

type ScopeFilter = 'week' | 'all_time' | 'friends';

export function LeaderboardView({
  userSolvedCount,
  userStreakDays,
  userXp,
}: LeaderboardViewProps) {
  const [scope, setScope] = useState<ScopeFilter>('week');

  const rawEntries: LeaderboardEntry[] =
    scope === 'all_time' ? LEADERBOARD_ALL_TIME : LEADERBOARD_WEEK;

  const syncedEntries = rawEntries
    .map((entry) =>
      entry.isYou
        ? {
            ...entry,
            solved: scope === 'all_time' ? entry.solved + Math.max(0, userSolvedCount - 42) : userSolvedCount,
            streakDays: userStreakDays,
            xp: scope === 'all_time' ? entry.xp + Math.max(0, userXp - 1240) : userXp,
          }
        : entry,
    )
    .filter((entry) => (scope === 'friends' ? entry.isFriend : true))
    .sort((a, b) => b.xp - a.xp)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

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
              RANKINGS · WEEK 48
            </span>
            <span className="rounded-full border border-[#FFFFFF17] bg-[#FFFFFF08] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#9A9AB5]">
              {scope === 'friends' ? 'SIMULATED FRIENDS' : 'SIMULATED DEMO'}
            </span>
          </div>
          <h1 className="text-[44px] font-bold leading-[48px] tracking-[-0.03em] text-[#F2F2FA]">
            Leaderboard
          </h1>
          <p className="text-[16px] leading-6 text-[#9A9AB5]">
            Har hafte XP reset hota hai. Solve karo, streak bachao, upar jao.
          </p>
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
