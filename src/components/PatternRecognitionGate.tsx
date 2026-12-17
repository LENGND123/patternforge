import { useMemo, useState } from 'react';
import type {
  ExplanationLang,
  PatternAccuracyStats,
  PatternNode,
  Problem,
} from '../types';
import { getUiCopy, getWhyPatternText } from '../utils/hinglish';
import {
  getAccuracyPercentage,
  getPatternQuizOptions,
} from '../utils/patternRecognition';

interface PatternRecognitionGateProps {
  mode: 'gate' | 'drill';
  problem: Problem;
  patterns: PatternNode[];
  explanationLang: ExplanationLang;
  accuracyStats: PatternAccuracyStats;
  drillIndex?: number;
  drillTotal?: number;
  onToggleExplanationLang: () => void;
  onGuess: (problem: Problem, chosenPatternId: string, isCorrect: boolean) => void;
  onProceedToEditor: () => void;
  onNextDrill?: () => void;
  onClose: () => void;
}

export function PatternRecognitionGate({
  mode,
  problem,
  patterns,
  explanationLang,
  accuracyStats,
  drillIndex = 0,
  drillTotal = 8,
  onToggleExplanationLang,
  onGuess,
  onProceedToEditor,
  onNextDrill,
  onClose,
}: PatternRecognitionGateProps) {
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const copy = getUiCopy(explanationLang);

  const options = useMemo(
    () => getPatternQuizOptions(problem, patterns),
    [problem, patterns],
  );

  const accuracyPct = getAccuracyPercentage(accuracyStats);
  const isAnswered = selectedPatternId !== null;
  const isCorrect = selectedPatternId === problem.patternId;
  const correctPattern = patterns.find((p) => p.id === problem.patternId);

  const diffBadge =
    problem.difficulty === 'E'
      ? 'border-[#3DDC9766] text-[#3DDC97]'
      : problem.difficulty === 'M'
        ? 'border-[#FFB02066] text-[#FFB020]'
        : 'border-[#FF6B7A66] text-[#FF6B7A]';

  const handleChoose = (patternId: string) => {
    if (isAnswered) return;
    setSelectedPatternId(patternId);
    onGuess(problem, patternId, patternId === problem.patternId);
  };

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[820px] flex-1 flex-col justify-center gap-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-[#FFFFFF1F] bg-[#FFFFFF08] px-3.5 py-1.5 font-mono text-[12px] text-[#9A9AB5] transition-colors hover:text-[#F2F2FA]"
          >
            ← Back
          </button>
          <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-[#00F0FF]">
            {mode === 'drill'
              ? `PATTERN DRILL · ${drillIndex + 1} / ${drillTotal}`
              : 'PATTERN PEHCHANO · RECOGNITION CHECK'}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleExplanationLang}
            className="cursor-pointer rounded-full border border-[#FF3DCB66] bg-[#FF3DCB14] px-3 py-1 font-mono text-[11px] font-semibold text-[#FF3DCB]"
          >
            {explanationLang === 'hinglish' ? 'HINGLISH ON' : 'EN MODE'}
          </button>
          <div className="rounded-full border border-[#00F0FF55] bg-[#00F0FF12] px-3 py-1 font-mono text-[11px] text-[#00F0FF]">
            Accuracy:{' '}
            {accuracyStats.attempts > 0
              ? `${accuracyPct}% (${accuracyStats.correct}/${accuracyStats.attempts})`
              : 'New'}
            {accuracyStats.streak > 1 ? ` · ${accuracyStats.streak} streak` : ''}
          </div>
        </div>
      </div>

      {/* Blinded Problem Card (pattern & tags hidden until user guesses) */}
      <section className="flex flex-col gap-5 rounded-[24px] border border-[#FFFFFF1A] bg-[#FFFFFF0A] p-7 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-2">
            <span className="text-[14px] font-medium text-[#FF3DCB]">
              {copy.recognitionQuestion}
            </span>
            <h1 className="text-[28px] font-bold leading-8 tracking-[-0.02em] text-[#F2F2FA]">
              {problem.title}
            </h1>
          </div>
          <span className={`rounded-full border px-3 py-1 font-mono text-[12px] font-bold ${diffBadge}`}>
            {problem.difficulty === 'E'
              ? 'EASY'
              : problem.difficulty === 'M'
                ? 'MEDIUM'
                : 'HARD'}
          </span>
        </div>

        <p className="text-[15px] leading-6 text-[#E2E2F0]">{problem.description}</p>

        {problem.examples[0] && (
          <div className="rounded-[12px] border border-[#FFFFFF12] bg-[#0A0A12] px-4 py-3 font-mono text-[13px] leading-5 text-[#D7D7E8]">
            {problem.examples[0].text}
          </div>
        )}

        {/* 4 Choices */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {options.map((opt) => {
            const isSelected = selectedPatternId === opt.id;
            const isThisCorrect = opt.id === problem.patternId;

            let cardStyle =
              'border-[#FFFFFF1A] bg-[#FFFFFF08] hover:border-[#00F0FF66] hover:bg-[#00F0FF10] cursor-pointer';
            if (isAnswered) {
              if (isThisCorrect) {
                cardStyle = 'border-[#3DDC97] bg-[#3DDC971A] cursor-default';
              } else if (isSelected) {
                cardStyle = 'border-[#FF6B7A] bg-[#FF6B7A1A] cursor-default';
              } else {
                cardStyle = 'border-[#FFFFFF10] bg-[#FFFFFF04] opacity-55 cursor-default';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(opt.id)}
                className={`flex items-center justify-between gap-3 rounded-[16px] border px-4 py-4 text-left transition-all ${cardStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#FFFFFF1F] bg-[#07070D] font-mono text-[13px] font-bold text-[#00F0FF]">
                    {opt.code}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-semibold text-[#F2F2FA]">{opt.name}</span>
                    <span className="font-mono text-[11px] text-[#9A9AB5]">
                      {opt.numberLabel.split('·')[0]?.trim()}
                    </span>
                  </div>
                </div>
                {isAnswered && isThisCorrect && (
                  <span className="font-mono text-[12px] font-bold text-[#3DDC97]">✓ MATCH</span>
                )}
                {isAnswered && isSelected && !isThisCorrect && (
                  <span className="font-mono text-[12px] font-bold text-[#FF6B7A]">✗ MISS</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Diagnosis Feedback */}
        {isAnswered && (
          <div
            className={`flex flex-col gap-3 rounded-[16px] border p-4 ${
              isCorrect
                ? 'border-[#3DDC9766] bg-[#3DDC9712]'
                : 'border-[#FFB02066] bg-[#FFB02010]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`font-mono text-[12px] font-bold tracking-[0.08em] ${
                  isCorrect ? 'text-[#3DDC97]' : 'text-[#FFB020]'
                }`}
              >
                {isCorrect
                  ? `SPOT ON! +15 RECOGNITION XP · ${correctPattern?.name.toUpperCase()}`
                  : `NOT QUITE · PATTERN IS ${correctPattern?.name.toUpperCase()} (QUEUED FOR REVIEW)`}
              </span>
            </div>
            <p className="text-[14px] leading-5 text-[#F2F2FA]">
              <strong className="font-mono text-[11px] text-[#00F0FF]">
                {copy.whyPatternLabel}:{' '}
              </strong>
              {getWhyPatternText(problem, explanationLang)}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {!isAnswered ? (
            <button
              type="button"
              onClick={onProceedToEditor}
              className="cursor-pointer font-mono text-[12px] text-[#9A9AB5] underline-offset-4 hover:text-[#F2F2FA] hover:underline"
            >
              Skip pattern quiz &amp; open editor →
            </button>
          ) : (
            <span className="font-mono text-[11px] text-[#9A9AB5]">
              Accuracy updated across {accuracyStats.attempts} checks
            </span>
          )}

          <div className="flex items-center gap-3">
            {mode === 'drill' && isAnswered && onNextDrill && (
              <button
                type="button"
                onClick={onNextDrill}
                className="cursor-pointer rounded-[12px] border border-[#00F0FF80] bg-[#00F0FF14] px-5 py-2.5 font-sans text-[14px] font-semibold text-[#00F0FF] hover:bg-[#00F0FF24]"
              >
                {drillIndex + 1 < drillTotal ? 'Next problem →' : 'Finish Drill'}
              </button>
            )}
            {isAnswered && (
              <button
                type="button"
                onClick={onProceedToEditor}
                className="pf-btn-cyan cursor-pointer rounded-[12px] px-5 py-2.5 font-sans text-[14px] font-bold"
              >
                Solve in Editor →
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
