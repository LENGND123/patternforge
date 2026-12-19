import { useState } from 'react';
import type { ExplanationLang, NavTab, UserProfile } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  streakDays: number;
  level: number;
  xp: number;
  explanationLang: ExplanationLang;
  onToggleExplanationLang: () => void;
  userProfile: UserProfile | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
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
  explanationLang,
  onToggleExplanationLang,
  userProfile,
  onOpenAuth,
  onSignOut,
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

      <div className="relative order-2 flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto lg:order-3">
        <button
          type="button"
          onClick={onToggleExplanationLang}
          title="Toggle English / Hinglish explanations across guides, hints, and AI tutor"
          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] font-semibold leading-4 transition-colors sm:px-3 sm:py-2 sm:text-[12px] ${
            explanationLang === 'hinglish'
              ? 'border-[#FF3DCB80] bg-[#FF3DCB1F] text-[#FF3DCB]'
              : 'border-[#FFFFFF24] bg-[#FFFFFF0A] text-[#9A9AB5] hover:text-[#F2F2FA]'
          }`}
        >
          {explanationLang === 'hinglish' ? 'HINGLISH' : 'EN'}
        </button>
        <div className="shrink-0 whitespace-nowrap rounded-full border border-[#FFB02066] px-2.5 py-1.5 sm:px-[14px] sm:py-2">
          <span className="font-mono text-[12px] font-semibold leading-4 text-[#FFB020] sm:text-[13px]">
            {streakDays} day streak
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          title="View level progress"
          className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#00F0FF66] px-2.5 py-1.5 transition-colors hover:bg-[#00F0FF14] sm:px-[14px] sm:py-2"
        >
          <span className="font-mono text-[12px] font-semibold leading-4 text-[#00F0FF] sm:text-[13px]">
            Lv {level} · {xp.toLocaleString('en-US')} XP
          </span>
        </button>

        {userProfile ? (
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#38E58D55] bg-[#38E58D14] px-3 py-1.5 font-mono text-[12px] font-semibold text-[#38E58D] sm:px-3.5 sm:py-2"
          >
            @{userProfile.username}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#FFFFFF24] bg-[#FFFFFF0A] px-3 py-1.5 font-sans text-[12px] font-semibold text-[#F2F2FA] transition-colors hover:border-[#00F0FF66] hover:text-[#00F0FF] sm:px-3.5 sm:py-2 sm:text-[13px]"
          >
            Sign in
          </button>
        )}

        {menuOpen && (
          <div className="absolute right-0 top-12 z-30 flex w-64 flex-col gap-2.5 rounded-[16px] border border-[#FFFFFF17] bg-[#0D0D16] p-4 shadow-2xl">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#9A9AB5]">
              <span>
                {(userProfile?.displayName || 'LOCAL GUEST').toUpperCase()} · LV {level}
              </span>
              <span className="text-[#00F0FF]">{xp.toLocaleString('en-US')} XP</span>
            </div>
            <div className="text-[12px] leading-4 text-[#9A9AB5]">
              {xpRemaining > 0
                ? `${xpRemaining} XP to reach Level ${level + 1}.`
                : 'Ready for next level!'}
            </div>
            {userProfile ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="cursor-pointer rounded-[10px] border border-[#FFFFFF24] px-3 py-1.5 font-mono text-[11px] text-[#F2F2FA] transition-colors hover:bg-[#FFFFFF12]"
              >
                Sign out (@{userProfile.username})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAuth();
                }}
                className="cursor-pointer rounded-[10px] border border-[#00F0FF66] px-3 py-1.5 font-mono text-[11px] text-[#00F0FF] transition-colors hover:bg-[#00F0FF14]"
              >
                Sign in for Cloud Sync
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onResetProgress();
              }}
              className="mt-1 cursor-pointer rounded-[10px] border border-[#FF6B7A66] px-3 py-1.5 font-mono text-[11px] text-[#FF6B7A] transition-colors hover:bg-[#FF6B7A14]"
            >
              Reset local progress
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
