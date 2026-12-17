import { useState } from 'react';
import { PatternVisualizer } from '../components/PatternVisualizer';
import type { Difficulty, ExplanationLang, PatternNode, Problem } from '../types';
import { getPatternLocalization, getUiCopy } from '../utils/hinglish';

interface PatternPageViewProps {
  pattern: PatternNode;
  patterns: PatternNode[];
  problems: Problem[];
  streakDays: number;
  explanationLang: ExplanationLang;
  onSelectPattern: (patternId: string) => void;
  onOpenProblem: (problemId: string) => void;
}

type DiffFilter = 'all' | Difficulty;

export function PatternPageView({
  pattern,
  patterns,
  problems,
  streakDays,
  explanationLang,
  onSelectPattern,
  onOpenProblem,
}: PatternPageViewProps) {
  const [diffFilter, setDiffFilter] = useState<DiffFilter>('all');
  const [hideSolved, setHideSolved] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(true);
  const copy = getUiCopy(explanationLang);
  const localized = getPatternLocalization(pattern, explanationLang);

  const patternProblems = problems.filter((p) => p.patternId === pattern.id);
  const solvedCount =
    patternProblems.length > 0
      ? patternProblems.filter((p) => p.status === 'solved').length
      : pattern.solvedCount;
  const totalCount =
    patternProblems.length > 0 ? patternProblems.length : pattern.totalProblems;
  const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  const filteredProblems = patternProblems.filter((p) => {
    if (hideSolved && p.status === 'solved') return false;
    if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
    return true;
  });

  const currentQuestion =
    patternProblems.find((p) => p.status === 'resume') ??
    patternProblems.find((p) => p.status === 'unsolved') ??
    patternProblems[0];

  const unlockedPatterns = patterns.filter((p) => p.status !== 'locked');

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1000px] flex-col gap-5 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[12px] font-medium leading-4 tracking-[0.12em] text-[#00F0FF]">
              {pattern.numberLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {unlockedPatterns.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPattern(p.id)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    p.id === pattern.id
                      ? 'bg-[#00F0FF24] text-[#00F0FF]'
                      : 'text-[#9A9AB5] hover:text-[#F2F2FA]'
                  }`}
                >
                  {p.code}
                </button>
              ))}
            </div>
          </div>
          <h1 className="text-[44px] font-bold leading-[48px] tracking-[-0.03em] text-[#F2F2FA]">
            {pattern.name}
          </h1>
          <p className="text-[16px] leading-6 text-[#9A9AB5]">{localized.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (currentQuestion) onOpenProblem(currentQuestion.id);
          }}
          disabled={!currentQuestion}
          className="cursor-pointer self-start rounded-[12px] border border-[#00F0FF80] px-5 py-[11px] font-sans text-[14px] font-semibold leading-[18px] text-[#00F0FF] transition-colors hover:bg-[#00F0FF14] disabled:opacity-50 sm:self-auto"
        >
          Go to current question
        </button>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-[14px]">
        <div className="h-[6px] flex-1 overflow-hidden rounded-[3px] bg-[#FFFFFF17]">
          <div
            style={{ width: `${pct}%` }}
            className="h-[6px] rounded-[3px] bg-[#00F0FF] transition-all duration-300"
          />
        </div>
        <span className="font-mono text-[13px] leading-4 text-[#F2F2FA]">{pct}%</span>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-[14px] md:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-[16px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[18px] py-4">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-[28px] font-bold leading-[34px] text-[#F2F2FA]">
              {solvedCount}
            </span>
            <span className="text-[13px] leading-4 text-[#9A9AB5]">/{totalCount}</span>
          </div>
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
            SOLVED
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-[16px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[18px] py-4">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-[28px] font-bold leading-[34px] text-[#F2F2FA]">
              {pattern.hintsUsed}
            </span>
            <span className="text-[13px] leading-4 text-[#9A9AB5]">/{pattern.totalHints}</span>
          </div>
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
            HINTS USED
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-[16px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[18px] py-4">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-[28px] font-bold leading-[34px] text-[#F2F2FA]">
              {streakDays}
            </span>
            <span className="text-[13px] leading-4 text-[#9A9AB5]">days</span>
          </div>
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
            STREAK
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-[16px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[18px] py-4">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-[28px] font-bold leading-[34px] text-[#F2F2FA]">
              {pattern.timeTodayMin}
            </span>
            <span className="text-[13px] leading-4 text-[#9A9AB5]">min</span>
          </div>
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
            TIME TODAY
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'E', label: 'Easy' },
              { id: 'M', label: 'Medium' },
              { id: 'H', label: 'Hard' },
            ] as const
          ).map((pill) => {
            const active = diffFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setDiffFilter(pill.id)}
                className={`cursor-pointer rounded-full px-4 py-2 font-sans text-[13px] leading-4 transition-colors ${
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

        <button
          type="button"
          onClick={() => setHideSolved((prev) => !prev)}
          className={`cursor-pointer font-mono text-[12px] leading-4 transition-colors ${
            hideSolved ? 'text-[#00F0FF]' : 'text-[#9A9AB5] hover:text-[#F2F2FA]'
          }`}
        >
          Hide solved {hideSolved ? '●' : '○'}
        </button>
      </div>

      {/* Card 01: Learn / Guide */}
      <div className="rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-[22px] py-[18px]">
        <button
          type="button"
          onClick={() => setGuideOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between text-left"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#3DDC9766] font-mono text-[13px] font-bold leading-4 text-[#3DDC97]">
              01
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[17px] font-semibold leading-[22px] text-[#F2F2FA]">
                {copy.patternGuideTitle}
              </span>
              <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
                guide · template · 2 min visual
              </span>
            </div>
          </div>
          <span className="font-mono text-[14px] leading-[18px] text-[#9A9AB5]">
            {guideOpen ? '▼' : '▶'}
          </span>
        </button>

        {guideOpen && (
          <div className="mt-4 flex flex-col gap-4 border-t border-[#FFFFFF17] pt-4">
            <p className="text-[14px] leading-5 text-[#F2F2FA]">{localized.guideSummary}</p>
            {pattern.visual && <PatternVisualizer visual={pattern.visual} />}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-[14px] border border-[#FFFFFF17] bg-[#0A0A12] p-4">
                <span className="font-mono text-[11px] tracking-[0.1em] text-[#00F0FF]">
                  CORE STEPS
                </span>
                <ul className="flex flex-col gap-2 text-[13px] leading-5 text-[#9A9AB5]">
                  {localized.guideSteps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-[#00F0FF]">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2 rounded-[14px] border border-[#FFFFFF17] bg-[#0A0A12] p-4">
                <span className="font-mono text-[11px] tracking-[0.1em] text-[#FF3DCB]">
                  REUSABLE TEMPLATE
                </span>
                <pre className="overflow-x-auto font-mono text-[12px] leading-[18px] text-[#F2F2FA]">
                  {pattern.templateCode}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Card 02: Questions */}
      <div className="flex flex-col gap-[14px] rounded-[20px] border border-[#00F0FF40] bg-[#FFFFFF0A] px-[22px] py-[18px]">
        <button
          type="button"
          onClick={() => setQuestionsOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between text-left"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#00F0FF66] font-mono text-[13px] font-bold leading-4 text-[#00F0FF]">
              02
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[17px] font-semibold leading-[22px] text-[#F2F2FA]">
                {copy.patternQuestionsTitle}
              </span>
              <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
                {totalCount} problems · {solvedCount}/{totalCount}
              </span>
            </div>
          </div>
          <span className="font-mono text-[14px] leading-[18px] text-[#9A9AB5]">
            {questionsOpen ? '▼' : '▶'}
          </span>
        </button>

        {questionsOpen && (
          <div className="flex flex-col">
            {filteredProblems.length === 0 ? (
              <div className="border-t border-[#FFFFFF17] py-4 text-[14px] text-[#9A9AB5]">
                No problems match the current filter.
              </div>
            ) : (
              filteredProblems.map((prob) => {
                const isSolved = prob.status === 'solved';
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
                    className="flex cursor-pointer items-center gap-[14px] border-t border-[#FFFFFF17] py-[11px] text-left transition-colors hover:bg-[#FFFFFF06]"
                  >
                    {isSolved ? (
                      <div className="h-5 w-5 shrink-0 rounded-[6px] bg-[#00F0FF]" />
                    ) : (
                      <div
                        className={`h-5 w-5 shrink-0 rounded-[6px] border-[1.5px] ${
                          prob.status === 'resume'
                            ? 'border-dashed border-[#FF3DCB]'
                            : 'border-[#FFFFFF4D]'
                        }`}
                      />
                    )}
                    <span
                      className={`flex-1 text-[15px] leading-[18px] ${
                        isSolved ? 'text-[#9A9AB5]' : 'text-[#F2F2FA]'
                      }`}
                    >
                      {prob.title}
                    </span>
                    <span
                      className={`w-5 shrink-0 text-right font-mono text-[12px] font-bold leading-4 ${diffColor}`}
                    >
                      {prob.difficulty}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Aaj Ka Focus */}
        <div className="flex flex-col gap-1.5 rounded-[14px] border border-[#00F0FF40] bg-[#00F0FF12] px-4 py-[14px]">
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.12em] text-[#00F0FF]">
            {copy.focusBannerLabel}
          </span>
          <p className="text-[14px] leading-5 text-[#F2F2FA]">{localized.focusTip}</p>
        </div>
      </div>
    </div>
  );
}
