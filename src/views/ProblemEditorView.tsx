import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseStatus, Problem } from '../types';
import {
  runCustomInputInSandbox,
  runSolutionCodeInSandbox,
  type CaseResult,
} from '../utils/codeRunner';

interface ProblemEditorViewProps {
  problem: Problem;
  savedCode?: string;
  hasNextProblem: boolean;
  streakDays: number;
  level: number;
  xp: number;
  onCodeChange: (problemId: string, code: string) => void;
  onBackToMap: () => void;
  onBackToPattern: (patternId: string) => void;
  onProblemSolved: (problemId: string, xpReward: number) => void;
  onOpenNextProblem: () => void;
  onHintUsed: () => void;
  onFailedRunCountChange: (count: number) => void;
}

export function ProblemEditorView({
  problem,
  savedCode,
  hasNextProblem,
  streakDays,
  level,
  xp,
  onCodeChange,
  onBackToMap,
  onBackToPattern,
  onProblemSolved,
  onOpenNextProblem,
  onHintUsed,
  onFailedRunCountChange,
}: ProblemEditorViewProps) {
  const initialCode = savedCode ?? problem.starterCode;
  const [code, setCode] = useState(initialCode);
  const [caseResults, setCaseResults] = useState<CaseResult[]>(() =>
    problem.testCases.map((tc) => ({
      id: tc.id,
      status: tc.initialStatus ?? 'idle',
      actualDisplay: tc.initialStatus === 'pass' ? tc.expectedDisplay : '—',
      logs: [],
      runtimeMs: 0,
    })),
  );
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [openedHints, setOpenedHints] = useState<boolean[]>([true, true]);
  const [pseudocodeRevealed, setPseudocodeRevealed] = useState(false);
  const [failedRuns, setFailedRuns] = useState(0);
  const [solutionLoaded, setSolutionLoaded] = useState(false);
  const [submitBanner, setSubmitBanner] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customArgsRaw, setCustomArgsRaw] = useState(() =>
    problem.testCases[0]?.args.map((a) => JSON.stringify(a)).join(', ') ?? '',
  );
  const [customResult, setCustomResult] = useState<{
    ok: boolean;
    outputDisplay: string;
    logs: string[];
    runtimeMs: number;
    error?: string;
  } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const runEpochRef = useRef(0);

  useEffect(() => {
    return () => {
      runEpochRef.current += 1;
    };
  }, []);

  // Notify parent when failedRuns reaches unlock threshold without calling setState during render/updater
  useEffect(() => {
    onFailedRunCountChange(failedRuns);
  }, [failedRuns, onFailedRunCountChange]);

  const updateCode = (next: string) => {
    setCode(next);
    onCodeChange(problem.id, next);
  };

  const solutionUnlocked = failedRuns >= 3;
  const usedHintsCount =
    openedHints.filter(Boolean).length +
    (pseudocodeRevealed ? 1 : 0) +
    (solutionLoaded ? 1 : 0);

  const allCasesPassed = caseResults.length > 0 && caseResults.every((c) => c.status === 'pass');

  const lines = code.split('\n');
  const lineNumbers = lines.map((_, idx) => idx + 1).join('\n');

  const handleToggleHint = (idx: number) => {
    const wasOpen = openedHints[idx] ?? false;
    if (!wasOpen) onHintUsed();
    setOpenedHints((prev) => {
      const next = [...prev];
      next[idx] = !wasOpen;
      return next;
    });
  };

  const handleRevealPseudocode = () => {
    if (!pseudocodeRevealed) {
      onHintUsed();
    }
    setPseudocodeRevealed((prev) => !prev);
  };

  const handleLoadSolution = () => {
    if (!solutionUnlocked) return;
    updateCode(problem.solutionCode);
    setSolutionLoaded(true);
    setCompileError(null);
  };

  const handleRun = useCallback(async () => {
    if (isRunning) return false;
    const epoch = ++runEpochRef.current;
    setIsRunning(true);
    setSubmitBanner(null);

    try {
      if (customMode) {
        const out = await runCustomInputInSandbox(code, problem.fnName, customArgsRaw);
        if (runEpochRef.current !== epoch) return false;
        setCustomResult(out);
        return out.ok;
      }

      const outcome = await runSolutionCodeInSandbox(
        code,
        problem.fnName,
        problem.testCases,
        problem.compareMode ?? 'exact',
      );
      if (runEpochRef.current !== epoch) return false;

      setCaseResults(outcome.results);
      setCompileError(outcome.compileError ?? null);

      if (!outcome.allPassed) {
        setFailedRuns((prev) => prev + 1);
        const firstFail = outcome.results.find((r) => r.status === 'fail');
        if (firstFail) setSelectedCaseId(firstFail.id);
      } else {
        setSelectedCaseId(outcome.results[0]?.id ?? null);
      }
      return outcome.allPassed;
    } finally {
      if (runEpochRef.current === epoch) {
        setIsRunning(false);
      }
    }
  }, [
    code,
    customArgsRaw,
    customMode,
    isRunning,
    problem.compareMode,
    problem.fnName,
    problem.testCases,
  ]);

  const handleSubmit = useCallback(async () => {
    if (isRunning) return;
    const epoch = ++runEpochRef.current;
    setIsRunning(true);
    setCustomMode(false);

    try {
      const outcome = await runSolutionCodeInSandbox(
        code,
        problem.fnName,
        problem.testCases,
        problem.compareMode ?? 'exact',
      );
      if (runEpochRef.current !== epoch) return;

      setCaseResults(outcome.results);
      setCompileError(outcome.compileError ?? null);

      if (outcome.allPassed) {
        setSelectedCaseId(outcome.results[0]?.id ?? null);
        const alreadySolved = problem.status === 'solved';
        onProblemSolved(problem.id, alreadySolved ? 0 : problem.xpReward);
        setSubmitBanner(
          alreadySolved
            ? 'All test cases passed! Solution verified.'
            : `Accepted! +${problem.xpReward} XP earned.`,
        );
      } else {
        setFailedRuns((prev) => prev + 1);
        const firstFail = outcome.results.find((r) => r.status === 'fail');
        if (firstFail) setSelectedCaseId(firstFail.id);
        setSubmitBanner('Some test cases failed. Check the failing case below.');
      }
    } finally {
      if (runEpochRef.current === epoch) {
        setIsRunning(false);
      }
    }
  }, [
    code,
    isRunning,
    onProblemSolved,
    problem.compareMode,
    problem.fnName,
    problem.id,
    problem.status,
    problem.testCases,
    problem.xpReward,
  ]);

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        handleSubmit();
      } else {
        handleRun();
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextCode = `${code.slice(0, start)}  ${code.slice(end)}`;
      updateCode(nextCode);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const diffBadge =
    problem.difficulty === 'E'
      ? { label: 'EASY', color: 'text-[#3DDC97]', border: 'border-[#3DDC9766]' }
      : problem.difficulty === 'M'
        ? { label: 'MEDIUM', color: 'text-[#FFB020]', border: 'border-[#FFB02066]' }
        : { label: 'HARD', color: 'text-[#FF6B7A]', border: 'border-[#FF6B7A66]' };

  const activeCase =
    selectedCaseId !== null
      ? problem.testCases.find((tc) => tc.id === selectedCaseId)
      : null;
  const activeCaseResult =
    selectedCaseId !== null
      ? caseResults.find((cr) => cr.id === selectedCaseId)
      : null;

  return (
    <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col gap-5">
      {/* Top Bar */}
      <header className="flex min-h-10 w-full shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-[14px]">
          <button
            type="button"
            onClick={onBackToMap}
            title="Back to Pattern Map"
            className="pf-brand-mark h-7 w-7 shrink-0 cursor-pointer rounded-[8px] transition-transform hover:scale-105"
          />
          <button
            type="button"
            onClick={() => onBackToPattern(problem.patternId)}
            className="shrink-0 cursor-pointer text-[14px] leading-[18px] text-[#9A9AB5] transition-colors hover:text-[#F2F2FA]"
          >
            {problem.patternName}
          </button>
          <span className="text-[14px] leading-[18px] text-[#9A9AB5]">/</span>
          <span className="truncate text-[14px] font-semibold leading-[18px] text-[#F2F2FA]">
            {problem.title}
          </span>
        </div>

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

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row">
        {/* Problem Panel */}
        <section className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] p-6 lg:w-[560px]">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-[24px] font-bold leading-[30px] tracking-[-0.02em] text-[#F2F2FA]">
              {problem.title}
            </h1>
            {problem.status === 'solved' && (
              <span className="shrink-0 rounded-full border border-[#3DDC9766] bg-[#3DDC9714] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#3DDC97]">
                SOLVED
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border ${diffBadge.border} px-[10px] py-1 font-mono text-[12px] font-bold leading-4 ${diffBadge.color}`}
            >
              {diffBadge.label}
            </span>
            {problem.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#FFFFFF17] px-[10px] py-1 font-mono text-[12px] leading-4 text-[#9A9AB5]"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="text-[15px] leading-6 text-[#F2F2FA]">{problem.description}</p>

          <div className="flex flex-col gap-3">
            {problem.examples.map((ex) => (
              <div
                key={ex.title}
                className="flex flex-col gap-2 rounded-[12px] bg-[#FFFFFF0A] px-4 py-[14px]"
              >
                <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
                  {ex.title}
                </span>
                <span className="font-mono text-[13px] leading-5 text-[#F2F2FA]">
                  {ex.text}
                </span>
              </div>
            ))}
          </div>

          {/* AI Hints */}
          <div className="mt-auto flex flex-col gap-[10px] pt-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] leading-4 tracking-[0.1em] text-[#9A9AB5]">
                AI HINTS
              </span>
              <span className="font-mono text-[11px] leading-[14px] text-[#9A9AB5]">
                {Math.min(4, usedHintsCount)} of 4 used
              </span>
            </div>

            {problem.hints.map((hint, idx) => {
              const isOpen = openedHints[idx] ?? false;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleHint(idx)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border px-[14px] py-3 text-left transition-colors ${
                    isOpen
                      ? 'border-[#00F0FF66] bg-[#00F0FF0F]'
                      : 'border-[#FFFFFF17] hover:bg-[#FFFFFF06]'
                  }`}
                >
                  <span className="text-[14px] leading-5 text-[#F2F2FA]">
                    {isOpen ? hint : `Hint ${idx + 1}: Click to reveal`}
                  </span>
                  <span
                    className={`w-[52px] shrink-0 text-right font-mono text-[11px] leading-[14px] ${
                      isOpen ? 'text-[#00F0FF]' : 'text-[#9A9AB5]'
                    }`}
                  >
                    {isOpen ? 'OPENED' : 'REVEAL'}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleRevealPseudocode}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-[#FF3DCB66] px-[14px] py-3 text-left transition-colors hover:bg-[#FF3DCB0F]"
            >
              <span className="text-[14px] leading-[18px] text-[#F2F2FA]">
                Show pseudocode
              </span>
              <span className="w-[52px] shrink-0 text-right font-mono text-[11px] leading-[14px] text-[#FF3DCB]">
                {pseudocodeRevealed ? 'OPENED' : 'REVEAL'}
              </span>
            </button>

            {pseudocodeRevealed && (
              <pre className="overflow-x-auto rounded-[12px] border border-[#FF3DCB40] bg-[#0A0A12] p-3 font-mono text-[12px] leading-[18px] text-[#F2F2FA]">
                {problem.pseudocode}
              </pre>
            )}

            <button
              type="button"
              onClick={handleLoadSolution}
              disabled={!solutionUnlocked}
              className={`flex items-center justify-between gap-3 rounded-[12px] border px-[14px] py-3 text-left transition-colors ${
                solutionUnlocked
                  ? 'cursor-pointer border-[#3DDC9766] bg-[#3DDC970F] hover:bg-[#3DDC971A]'
                  : 'cursor-default border-[#FFFFFF17]'
              }`}
            >
              <span
                className={`text-[14px] leading-[18px] ${
                  solutionUnlocked ? 'text-[#3DDC97]' : 'text-[#9A9AB5]'
                }`}
              >
                {solutionUnlocked
                  ? 'Full solution unlocked · click to load into editor'
                  : `Full solution · unlocks after ${Math.max(1, 3 - failedRuns)} more failed run${3 - failedRuns === 1 ? '' : 's'}`}
              </span>
              <span
                className={`w-[60px] shrink-0 text-right font-mono text-[11px] leading-[14px] ${
                  solutionUnlocked ? 'text-[#3DDC97]' : 'text-[#9A9AB5]'
                }`}
              >
                {solutionUnlocked ? (solutionLoaded ? 'LOADED' : 'UNLOCK') : 'LOCKED'}
              </span>
            </button>
          </div>
        </section>

        {/* Editor Panel */}
        <section className="flex min-h-[520px] min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A]">
          {/* Editor Tabs */}
          <div className="flex items-center justify-between border-b border-[#FFFFFF17] px-5 py-3">
            <div className="flex items-center gap-2">
              <div className="rounded-[8px] bg-[#00F0FF1F] px-3 py-1.5">
                <span className="font-mono text-[13px] leading-4 text-[#00F0FF]">
                  solution.js
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCustomMode((prev) => !prev)}
                className={`cursor-pointer rounded-[8px] px-3 py-1.5 font-mono text-[12px] leading-4 transition-colors ${
                  customMode
                    ? 'bg-[#FF3DCB24] text-[#FF3DCB]'
                    : 'text-[#9A9AB5] hover:text-[#F2F2FA]'
                }`}
              >
                Custom input
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[11px] text-[#9A9AB5]/70 sm:inline">
                Ctrl+Enter Run
              </span>
              <button
                type="button"
                onClick={() => {
                  updateCode(problem.starterCode);
                  setCompileError(null);
                  setSubmitBanner(null);
                }}
                className="cursor-pointer font-mono text-[11px] leading-4 text-[#9A9AB5] transition-colors hover:text-[#F2F2FA]"
              >
                Reset
              </button>
              <span className="font-mono text-[12px] leading-4 text-[#9A9AB5]">
                JavaScript
              </span>
            </div>
          </div>

          {/* Code Area */}
          <div className="flex min-h-0 flex-1 gap-[18px] overflow-auto bg-[#0A0A12] p-5">
            <pre
              aria-hidden="true"
              className="select-none text-right font-mono text-[13px] leading-[22px] text-[#9A9AB5]"
            >
              {lineNumbers}
            </pre>
            <textarea
              aria-label="JavaScript solution editor"
              value={code}
              onChange={(e) => updateCode(e.target.value)}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              className="min-h-[300px] w-full flex-1 resize-none bg-transparent font-mono text-[13px] leading-[22px] text-[#F2F2FA] focus:outline-none"
            />
          </div>

          {/* Custom Input / Result Drawer */}
          {(customMode ||
            submitBanner ||
            compileError ||
            (activeCase && activeCaseResult)) && (
            <div className="flex flex-col gap-2 border-t border-[#FFFFFF17] bg-[#0E0E18] px-5 py-3 font-mono text-[12px] leading-[18px]">
              {customMode && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] tracking-[0.08em] text-[#FF3DCB]">
                      CUSTOM ARGUMENTS (COMMA-SEPARATED JSON)
                    </span>
                    {customResult && (
                      <span className="text-[11px] text-[#9A9AB5]">
                        {customResult.runtimeMs} ms
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={customArgsRaw}
                    onChange={(e) => setCustomArgsRaw(e.target.value)}
                    placeholder='e.g. "pwwkew"'
                    className="w-full rounded-[8px] border border-[#FFFFFF17] bg-[#0A0A12] px-3 py-1.5 font-mono text-[12px] text-[#F2F2FA] focus:border-[#00F0FF66] focus:outline-none"
                  />
                  {customResult && (
                    <div className="flex flex-col gap-1">
                      <div className={customResult.ok ? 'text-[#3DDC97]' : 'text-[#FF6B7A]'}>
                        {customResult.error
                          ? `Error: ${customResult.error}`
                          : `Output: ${customResult.outputDisplay}`}
                      </div>
                      {customResult.logs.length > 0 && (
                        <div className="text-[#9A9AB5]">
                          stdout: {customResult.logs.join(' | ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {submitBanner && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={
                      allCasesPassed && !compileError ? 'text-[#3DDC97]' : 'text-[#FF6B7A]'
                    }
                  >
                    {submitBanner}
                  </span>
                  {allCasesPassed && !compileError && hasNextProblem && (
                    <button
                      type="button"
                      onClick={onOpenNextProblem}
                      className="cursor-pointer rounded-full border border-[#00F0FF66] bg-[#00F0FF14] px-3 py-1 font-sans text-[12px] font-semibold text-[#00F0FF] transition-colors hover:bg-[#00F0FF24]"
                    >
                      Next problem →
                    </button>
                  )}
                </div>
              )}

              {compileError && (
                <div className="text-[#FF6B7A]">Syntax/Runtime: {compileError}</div>
              )}

              {!customMode && activeCase && activeCaseResult && (
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#9A9AB5]">
                    <span>
                      <strong className="text-[#F2F2FA]">{activeCase.label}:</strong>{' '}
                      {activeCase.inputDisplay}
                    </span>
                    <span>
                      Expected:{' '}
                      <span className="text-[#3DDC97]">{activeCase.expectedDisplay}</span>
                    </span>
                    <span>
                      Output:{' '}
                      <span
                        className={
                          activeCaseResult.status === 'pass'
                            ? 'text-[#3DDC97]'
                            : activeCaseResult.status === 'fail'
                              ? 'text-[#FF6B7A]'
                              : 'text-[#9A9AB5]'
                        }
                      >
                        {activeCaseResult.error ?? activeCaseResult.actualDisplay}
                      </span>
                    </span>
                    {activeCaseResult.runtimeMs > 0 && (
                      <span className="text-[11px] text-[#9A9AB5]/80">
                        {activeCaseResult.runtimeMs} ms
                      </span>
                    )}
                  </div>
                  {activeCaseResult.logs.length > 0 && (
                    <div className="text-[11px] text-[#9A9AB5]">
                      stdout: {activeCaseResult.logs.join(' | ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Test Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FFFFFF17] px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              {problem.testCases.map((tc) => {
                const res = caseResults.find((r) => r.id === tc.id);
                const status: CaseStatus = res?.status ?? 'idle';
                const isSelected = !customMode && selectedCaseId === tc.id;

                const styleClass =
                  status === 'pass'
                    ? 'border-[#3DDC9766] text-[#3DDC97]'
                    : status === 'fail'
                      ? 'border-[#FF6B7A66] text-[#FF6B7A]'
                      : 'border-[#FFFFFF17] text-[#9A9AB5]';

                const symbol = status === 'pass' ? ' ✓' : status === 'fail' ? ' ✗' : '';

                return (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => {
                      setCustomMode(false);
                      setSelectedCaseId((prev) => (prev === tc.id ? null : tc.id));
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[12px] leading-4 transition-colors ${styleClass} ${
                      isSelected ? 'bg-[#FFFFFF12]' : 'hover:bg-[#FFFFFF08]'
                    }`}
                  >
                    {tc.label}
                    {symbol}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-[10px]">
              <button
                type="button"
                onClick={handleRun}
                disabled={isRunning}
                className="cursor-pointer rounded-[12px] border border-[#00F0FF80] px-[22px] py-[11px] font-sans text-[14px] font-semibold leading-[18px] text-[#00F0FF] transition-colors hover:bg-[#00F0FF14] disabled:cursor-wait disabled:opacity-60"
              >
                {isRunning ? 'Running...' : 'Run'}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isRunning}
                className={`cursor-pointer rounded-[12px] px-[22px] py-[11px] font-sans text-[14px] font-semibold leading-[18px] transition-all disabled:cursor-wait disabled:opacity-60 ${
                  allCasesPassed
                    ? 'pf-btn-cyan font-bold'
                    : 'bg-[#FFFFFF0F] text-[#9A9AB5] hover:bg-[#FFFFFF17] hover:text-[#F2F2FA]'
                }`}
              >
                Submit
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
