import type { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  streakDays: number;
  level: number;
  xp: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'map', label: 'Map' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'practice', label: 'Practice' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

export function Navbar({ activeTab, onSelectTab, streakDays, level, xp }: NavbarProps) {
  return (
    <header className="relative z-10 flex h-12 w-full shrink-0 items-center justify-between">
      <button
        type="button"
        onClick={() => onSelectTab('map')}
        className="flex cursor-pointer items-center gap-[10px] text-left transition-opacity hover:opacity-90"
      >
        <div className="pf-brand-mark h-7 w-7 shrink-0 rounded-[8px]" />
        <span className="font-sans text-[20px] font-bold leading-6 text-[#F2F2FA]">
          PatternForge
        </span>
      </button>

      <nav
        aria-label="Primary"
        className="flex items-center gap-1 rounded-full border border-[#FFFFFF17] bg-[#FFFFFF0A] p-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`cursor-pointer rounded-full px-[18px] py-2 font-sans text-[14px] leading-[18px] transition-colors ${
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

      <div className="flex shrink-0 items-center gap-[10px]">
        <div className="shrink-0 whitespace-nowrap rounded-full border border-[#FFB02066] px-[14px] py-2">
          <span className="font-mono text-[13px] font-semibold leading-4 text-[#FFB020]">
            {streakDays} day streak
          </span>
        </div>
        <div className="shrink-0 whitespace-nowrap rounded-full border border-[#00F0FF66] px-[14px] py-2">
          <span className="font-mono text-[13px] font-semibold leading-4 text-[#00F0FF]">
            Lv {level} · {xp.toLocaleString('en-US')} XP
          </span>
        </div>
      </div>
    </header>
  );
}
