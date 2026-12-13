import { useEffect, useRef, useState } from 'react';
import type { Difficulty, Problem } from '../types';

interface PracticeViewProps {
  problems: Problem[];
  onOpenProblem: (problemId: string) => void;
}

const PATTERN_CHIPS = [
  { id: 'all', label: 'All patterns' },
  { id: 'arrays', label: 'Arrays' },
  { id: 'two-pointers', label: 'Two Pointers' },
  { id: 'sliding-window', label: 'Sliding Window' },
  { id: 'binary-search', label: 'Binary Search' },
];

export function PracticeView({ problems, onOpenProblem }: PracticeViewProps) {
  const [search, setSearch] = useState('');
  const [selectedPattern, setSelectedPattern] = useState<string>('all');
  const [selectedDiff, setSelectedDiff] = useState<Difficulty | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = problems.filter((p) => {
    if (selectedPattern !== 'all' && p.patternId !== selectedPattern) return false;
    if (selectedDiff && p.difficulty !== selectedDiff) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.patternName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleSurpriseMe = () => {
    const pool = filtered.filter((p) => p.status !== 'solved');
    const source = pool.length > 0 ? pool : filtered.length > 0 ? filtered : problems;
    const pick = source[Math.floor(Math.random() * source.length)];
    if (pick) onOpenProblem(pick.id);
  };

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1000px] flex-col gap-5 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[12px] font-medium leading-4 tracking-[0.12em] text-[#00F0FF]">
            PRACTICE · 186 PROBLEMS
          </span>
          <h1 className="text-[44px] font-bold leading-[48px] tracking-[-0.03em] text-[#F2F2FA]">
            Practice
          </h1>
          <p className="text-[16px] leading-6 text-[#9A9AB5]">
            Pattern ke hisaab se chuno, ya seedha random problem utha lo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSurpriseMe}
          className="pf-btn-cyan cursor-pointer self-start rounded-[12px] px-5 py-[11px] font-sans text-[14px] font-bold leading-[18px] sm:self-auto"
        >
          Surprise me
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#FFFFFF17] bg-[#FFFFFF08] px-4 py-3">
        <input
          ref={searchInputRef}
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search problems or patterns"
          className="w-full bg-transparent font-sans text-[14px] leading-[18px] text-[#F2F2FA] placeholder:text-[#9A9AB5] focus:outline-none"
        />
        <kbd className="rounded-[6px] border border-[#FFFFFF17] px-2 py-[3px] font-mono text-[11px] leading-[14px] text-[#9A9AB5]">
          /
        </kbd>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {PATTERN_CHIPS.map((chip) => {
            const active = selectedPattern === chip.id;
            const isHighlightedSW = chip.id === 'sliding-window' && !active;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSelectedPattern(chip.id)}
                className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[13px] leading-4 transition-colors ${
                  active
                    ? 'bg-[#00F0FF] font-semibold text-[#07070D]'
                    : isHighlightedSW
                      ? 'border border-[#FF3DCB66] font-medium text-[#FF3DCB] hover:bg-[#FF3DCB14]'
                      : 'border border-[#FFFFFF17] font-medium text-[#9A9AB5] hover:text-[#F2F2FA]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { id: 'E', color: 'text-[#3DDC97]', activeBorder: 'border-[#3DDC97] bg-[#3DDC971A]' },
              { id: 'M', color: 'text-[#FFB020]', activeBorder: 'border-[#FFB020] bg-[#FFB0201A]' },
              { id: 'H', color: 'text-[#FF6B7A]', activeBorder: 'border-[#FF6B7A] bg-[#FF6B7A1A]' },
            ] as const
          ).map((d) => {
            const active = selectedDiff === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDiff((prev) => (prev === d.id ? null : d.id))}
                className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[12px] leading-4 transition-colors ${
                  d.color
                } ${active ? d.activeBorder : 'border-[#FFFFFF17] hover:bg-[#FFFFFF0A]'}`}
              >
                {d.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Problem List */}
      <div className="flex flex-col rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[22px] py-1.5">
        <div className="flex items-center gap-4 py-3 font-mono text-[11px] leading-[14px] tracking-[0.1em] text-[#9A9AB5]">
          <div className="w-6 shrink-0" />
          <div className="min-w-0 flex-1">PROBLEM</div>
          <div className="hidden w-[140px] shrink-0 sm:block">PATTERN</div>
          <div className="w-[40px] shrink-0 text-right">LVL</div>
          <div className="w-[70px] shrink-0 text-right">ACC.</div>
          <div className="w-[70px] shrink-0" />
        </div>

        {filtered.length === 0 ? (
          <div className="border-t border-[#FFFFFF17] py-6 text-center text-[14px] text-[#9A9AB5]">
            No problems found matching your filters.
          </div>
        ) : (
          filtered.map((prob) => {
            const isSolved = prob.status === 'solved';
            const isResume = prob.status === 'resume';
            const diffColor =
              prob.difficulty === 'E'
                ? 'text-[#3DDC97]'
                : prob.difficulty === 'M'
                  ? 'text-[#FFB020]'
                  : 'text-[#FF6B7A]';

            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => onOpenProblem(prob.id)}
                className="flex cursor-pointer items-center gap-4 border-t border-[#FFFFFF17] py-[13px] text-left transition-colors hover:bg-[#FFFFFF06]"
              >
                <div className="flex w-6 shrink-0 items-center">
                  {isSolved ? (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full bg-[#00F0FF]" />
                  ) : isResume ? (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-2 border-dashed border-[#FF3DCB]" />
                  ) : (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[1.5px] border-[#FFFFFF4D]" />
                  )}
                </div>

                <div
                  className={`min-w-0 flex-1 truncate text-[15px] leading-[18px] ${
                    isSolved ? 'text-[#9A9AB5]' : 'text-[#F2F2FA]'
                  }`}
                >
                  {prob.title}
                </div>

                <div
                  className={`hidden w-[140px] shrink-0 text-[13px] leading-4 sm:block ${
                    isSolved ? 'text-[#9A9AB5]' : 'text-[#F2F2FA]'
                  }`}
                >
                  {prob.patternName}
                </div>

                <div
                  className={`w-[40px] shrink-0 text-right font-mono text-[12px] font-bold leading-4 ${diffColor}`}
                >
                  {prob.difficulty}
                </div>

                <div
                  className={`w-[70px] shrink-0 text-right font-mono text-[13px] leading-4 ${
                    isSolved ? 'text-[#9A9AB5]' : 'text-[#F2F2FA]'
                  }`}
                >
                  {prob.acceptance}%
                </div>

                <div
                  className={`w-[70px] shrink-0 text-right font-mono text-[12px] leading-4 ${
                    isSolved
                      ? 'text-[#9A9AB5]'
                      : isResume
                        ? 'font-bold text-[#FF3DCB]'
                        : 'text-[#00F0FF]'
                  }`}
                >
                  {isSolved ? 'Solved' : isResume ? 'Resume' : 'Solve'}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
