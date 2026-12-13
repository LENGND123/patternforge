import { useState } from 'react';
import type { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  streakDays: number;
  level: number;
  xp: number;
  onResetProgress: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'map', label: 'Map' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'practice', label: 'Practice' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  streakDays,
  level,
  xp,
  onResetProgress,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const nextLevelXp = (level + 1) * 350;
  const xpRemaining = Math.max(0, nextLevelXp - xp);

  return (
    <header className="relative z-20 flex min-h-12 w-full shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <button
        type="button"
        onClick={() => onSelectTab('map')}
        className="order-1 flex cursor-pointer items-center gap-[10px] text-left transition-opacity hover:opacity-90"
      >
        <div className="pf-brand-mark h-7 w-7 shrink-0 rounded-[8px]" />
        <span className="font-sans text-[20px] font-bold leading-6 text-[#F2F2FA]">
          PatternForge
        </span>
      </button>

      <nav
        aria-label="Primary"
        className="order-3 flex w-full items-center justify-center gap-1 rounded-full border border-[#FFFFFF17] bg-[#FFFFFF0A] p-1 lg:order-2 lg:w-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`cursor-pointer rounded-full px-3.5 py-2 font-sans text-[14px] leading-[18px] transition-colors sm:px-[18px] ${
                isActive
                  ? 'bg-[#00F0FF24] font-semibold text-[#00F0FF]'
                  : 'font-medium text-[#9A9AB5] hover:text-[#F2F2FA]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="relative order-2 flex shrink-0 items-center gap-[10px] lg:order-3">
        <div className="shrink-0 whitespace-nowrap rounded-full border border-[#FFB02066] px-[14px] py-2">
          <span className="font-mono text-[13px] font-semibold leading-4 text-[#FFB020]">
            {streakDays} day streak
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          title="View level progress"
          className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#00F0FF66] px-[14px] py-2 transition-colors hover:bg-[#00F0FF14]"
        >
          <span className="font-mono text-[13px] font-semibold leading-4 text-[#00F0FF]">
            Lv {level} · {xp.toLocaleString('en-US')} XP
          </span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-12 z-30 flex w-60 flex-col gap-2.5 rounded-[16px] border border-[#FFFFFF17] bg-[#0D0D16] p-4 shadow-2xl">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#9A9AB5]">
              <span>NAWAZISH · LV {level}</span>
              <span className="text-[#00F0FF]">{xp.toLocaleString('en-US')} XP</span>
            </div>
            <div className="text-[12px] leading-4 text-[#9A9AB5]">
              {xpRemaining > 0
                ? `${xpRemaining} XP to reach Level ${level + 1}.`
                : 'Ready for next level!'}
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onResetProgress();
              }}
              className="mt-1 cursor-pointer rounded-[10px] border border-[#FF6B7A66] px-3 py-1.5 font-mono text-[11px] text-[#FF6B7A] transition-colors hover:bg-[#FF6B7A14]"
            >
              Reset progress
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
