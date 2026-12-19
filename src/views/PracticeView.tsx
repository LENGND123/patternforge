import { useEffect, useRef, useState } from 'react';
import { PLACEMENT_TRACKS } from '../data/placementTracks';
import type {
  Difficulty,
  ExplanationLang,
  PatternAccuracyStats,
  PatternNode,
  Problem,
  SpacedReviewEntry,
} from '../types';
import { trackEvent } from '../utils/analytics';
import { getUiCopy } from '../utils/hinglish';
import { getAccuracyPercentage } from '../utils/patternRecognition';

interface PracticeViewProps {
  problems: Problem[];
  patterns: PatternNode[];
  explanationLang: ExplanationLang;
  dueReviews: SpacedReviewEntry[];
  accuracyStats: PatternAccuracyStats;
  quizGateEnabled: boolean;
  onToggleQuizGate: () => void;
  onStartPatternDrill: (candidateIds?: string[]) => void;
  onOpenProblem: (problemId: string, skipQuiz?: boolean) => void;
}

type SortKey = 'default' | 'title' | 'pattern' | 'difficulty' | 'acceptance';
type SortDir = 'asc' | 'desc';

const DIFF_ORDER: Record<Difficulty, number> = { E: 1, M: 2, H: 3 };

export function PracticeView({
  problems,
  patterns,
  explanationLang,
  dueReviews,
  accuracyStats,
  quizGateEnabled,
  onToggleQuizGate,
  onStartPatternDrill,
  onOpenProblem,
}: PracticeViewProps) {
  const [search, setSearch] = useState('');
  const [selectedPattern, setSelectedPattern] = useState<string>('all');
  const [selectedTrackId, setSelectedTrackId] = useState<string>('all');
  const [selectedDiff, setSelectedDiff] = useState<Difficulty | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const copy = getUiCopy(explanationLang);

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

  const activeTrack = PLACEMENT_TRACKS.find((t) => t.id === selectedTrackId) ?? null;
  const trackIdSet = activeTrack ? new Set(activeTrack.problemIds) : null;
  const visibleProblems = problems;

  const patternChips = [
    { id: 'all', label: `All (${problems.length})` },
    ...patterns
      .filter((p) => visibleProblems.some((pr) => pr.patternId === p.id))
      .map((p) => ({
        id: p.id,
        label: `${p.name} (${visibleProblems.filter((pr) => pr.patternId === p.id).length})`,
      })),
  ];

  const filtered = visibleProblems.filter((p) => {
    if (trackIdSet && !trackIdSet.has(p.id)) return false;
    if (selectedPattern !== 'all' && p.patternId !== selectedPattern) return false;
    if (selectedDiff && p.difficulty !== selectedDiff) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.patternName.toLowerCase().includes(q) ||
        p.whyPattern.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortKey === 'default') return 0;
    const mul = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'title') return a.title.localeCompare(b.title) * mul;
    if (sortKey === 'pattern') return a.patternName.localeCompare(b.patternName) * mul;
    if (sortKey === 'difficulty') {
      return (DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]) * mul;
    }
    return (a.acceptance - b.acceptance) * mul;
  });

  const toggleSort = (key: Exclude<SortKey, 'default'>) => {
    if (sortKey === key) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortKey('default');
        setSortDir('asc');
      }
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleSurpriseMe = () => {
    const pool = filtered.filter((p) => p.status !== 'solved');
    const source = pool.length > 0 ? pool : filtered.length > 0 ? filtered : visibleProblems;
    const pick = source[Math.floor(Math.random() * source.length)];
    if (pick) onOpenProblem(pick.id);
  };

  const sortIndicator = (key: Exclude<SortKey, 'default'>) => {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  const accuracyPct = getAccuracyPercentage(accuracyStats);

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1000px] flex-col gap-5 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[12px] font-medium leading-4 tracking-[0.12em] text-[#00F0FF]">
            PRACTICE · {visibleProblems.length} PROBLEMS · {patterns.length} PATTERNS
          </span>
          <h1 className="text-[44px] font-bold leading-[48px] tracking-[-0.03em] text-[#F2F2FA]">
            Practice
          </h1>
          <p className="text-[16px] leading-6 text-[#9A9AB5]">{copy.practiceSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={onToggleQuizGate}
            title="Ask 'which pattern?' before opening an unsolved problem"
            className={`cursor-pointer rounded-[12px] border px-3.5 py-[11px] font-mono text-[12px] font-semibold leading-4 transition-colors ${
              quizGateEnabled
                ? 'border-[#00F0FF66] bg-[#00F0FF14] text-[#00F0FF]'
                : 'border-[#FFFFFF1F] bg-[#FFFFFF08] text-[#9A9AB5]'
            }`}
          >
            {copy.quizGateToggle}: {quizGateEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => onStartPatternDrill(filtered.map((p) => p.id))}
            className="cursor-pointer rounded-[12px] border border-[#FF3DCB80] bg-[#FF3DCB14] px-4 py-[11px] font-sans text-[13px] font-semibold leading-[18px] text-[#FF3DCB] transition-colors hover:bg-[#FF3DCB24]"
          >
            Pattern Drill{accuracyStats.attempts > 0 ? ` (${accuracyPct}%)` : ''}
          </button>
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="pf-btn-cyan cursor-pointer rounded-[12px] px-5 py-[11px] font-sans text-[14px] font-bold leading-[18px]"
          >
            Surprise me
          </button>
        </div>
      </div>

      {/* Placement & Company Tracks */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#9A9AB5]">
            {copy.tracksTitle.toUpperCase()}
          </span>
          {selectedTrackId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTrackId('all')}
              className="cursor-pointer font-mono text-[11px] text-[#00F0FF] hover:underline"
            >
              Show all {problems.length} problems
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLACEMENT_TRACKS.map((track) => {
            const trackSolved = track.problemIds.filter(
              (id) => problems.find((p) => p.id === id)?.status === 'solved',
            ).length;
            const total = track.problemIds.length;
            const pct = total > 0 ? Math.round((trackSolved / total) * 100) : 0;
            const active = selectedTrackId === track.id;

            return (
              <button
                key={track.id}
                type="button"
                onClick={() =>
                  setSelectedTrackId((prev) => {
                    const next = prev === track.id ? 'all' : track.id;
                    trackEvent('track_selected', { trackId: next });
                    return next;
                  })
                }
                className={`flex cursor-pointer flex-col gap-2 rounded-[16px] border p-4 text-left transition-all ${
                  active
                    ? 'border-[#00F0FF] bg-[#00F0FF12]'
                    : 'border-[#FFFFFF17] bg-[#FFFFFF08] hover:border-[#FFFFFF33]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ color: track.accent }}
                    className="font-mono text-[10px] font-semibold tracking-[0.1em]"
                  >
                    {track.badge}
                  </span>
                  <span className="font-mono text-[11px] text-[#9A9AB5]">
                    {trackSolved}/{total}
                  </span>
                </div>
                <div className="text-[14px] font-semibold leading-[19px] text-[#F2F2FA]">
                  {explanationLang === 'hinglish' ? track.titleHi : track.title}
                </div>
                <div className="flex flex-wrap gap-1">
                  {track.companies.slice(0, 3).map((co) => (
                    <span
                      key={co}
                      className="rounded-full border border-[#FFFFFF14] bg-[#07070D] px-2 py-0.5 font-mono text-[10px] text-[#9A9AB5]"
                    >
                      {co}
                    </span>
                  ))}
                </div>
                <div className="mt-auto h-1.5 w-full overflow-hidden rounded-full bg-[#FFFFFF14]">
                  <div
                    style={{ width: `${pct}%`, backgroundColor: track.accent }}
                    className="h-1.5 rounded-full transition-all"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Spaced Repetition Review Queue */}
      {dueReviews.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-[16px] border border-[#FFB0204D] bg-[#FFB0200D] px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#FFB020]">
              {copy.reviewTitle.toUpperCase()} ({dueReviews.length} DUE)
            </span>
            <span className="font-mono text-[11px] text-[#9A9AB5]">
              Resurfaced from struggled runs &amp; missed pattern checks
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {dueReviews.slice(0, 6).map((rev) => {
              const prob = problems.find((p) => p.id === rev.problemId);
              if (!prob) return null;
              return (
                <button
                  key={rev.problemId}
                  type="button"
                  onClick={() => onOpenProblem(prob.id)}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-[#FFB02055] bg-[#07070D] px-3 py-1.5 text-left transition-colors hover:border-[#FFB020]"
                >
                  <span className="font-sans text-[12px] font-medium text-[#F2F2FA]">
                    {prob.title}
                  </span>
                  <span className="font-mono text-[10px] text-[#FFB020]">{rev.reason}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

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
          {patternChips.map((chip) => {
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
      <div className="flex flex-col rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-4 py-1.5 sm:px-[22px]">
        <div className="flex items-center gap-2.5 py-3 font-mono text-[11px] leading-[14px] tracking-[0.1em] text-[#9A9AB5] sm:gap-4">
          <div className="w-5 shrink-0 sm:w-6" />
          <button
            type="button"
            onClick={() => toggleSort('title')}
            className="min-w-0 flex-1 cursor-pointer text-left transition-colors hover:text-[#F2F2FA]"
          >
            PROBLEM{sortIndicator('title')}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('pattern')}
            className="hidden w-[140px] shrink-0 cursor-pointer text-left transition-colors hover:text-[#F2F2FA] sm:block"
          >
            PATTERN{sortIndicator('pattern')}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('difficulty')}
            className="w-[34px] shrink-0 cursor-pointer text-right transition-colors hover:text-[#F2F2FA] sm:w-[40px]"
          >
            LVL{sortIndicator('difficulty')}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('acceptance')}
            className="hidden w-[70px] shrink-0 cursor-pointer text-right transition-colors hover:text-[#F2F2FA] sm:block"
          >
            ACC.{sortIndicator('acceptance')}
          </button>
          <div className="w-[54px] shrink-0 text-right text-[10px] text-[#9A9AB5]/70 sm:w-[70px]">
            {sorted.length}/{visibleProblems.length}
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="border-t border-[#FFFFFF17] py-6 text-center text-[14px] text-[#9A9AB5]">
            No problems found matching your filters.
          </div>
        ) : (
          sorted.map((prob) => {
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
                className="flex cursor-pointer items-center gap-2.5 border-t border-[#FFFFFF17] py-[13px] text-left transition-colors hover:bg-[#FFFFFF06] sm:gap-4"
              >
                <div className="flex w-5 shrink-0 items-center sm:w-6">
                  {isSolved ? (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full bg-[#00F0FF]" />
                  ) : isResume ? (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-2 border-dashed border-[#FF3DCB]" />
                  ) : (
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[1.5px] border-[#FFFFFF4D]" />
                  )}
                </div>

                <div
                  className={`min-w-0 flex-1 truncate text-[14px] leading-[18px] sm:text-[15px] ${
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
                  className={`w-[34px] shrink-0 text-right font-mono text-[12px] font-bold leading-4 sm:w-[40px] ${diffColor}`}
                >
                  {prob.difficulty}
                </div>

                <div
                  className={`hidden w-[70px] shrink-0 text-right font-mono text-[13px] leading-4 sm:block ${
                    isSolved ? 'text-[#9A9AB5]' : 'text-[#F2F2FA]'
                  }`}
                >
                  {prob.acceptance}%
                </div>

                <div
                  className={`w-[54px] shrink-0 text-right font-mono text-[12px] leading-4 sm:w-[70px] ${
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
