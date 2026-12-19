import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { FailingCaseContext } from '../App';
import type {
  CaseStatus,
  ChatMessage,
  ExplanationLang,
  Problem,
  ReviewQuality,
  SupportedLanguage,
} from '../types';
import { trackEvent } from '../utils/analytics';
import {
  runCustomInputInSandbox,
  runSolutionCodeInSandbox,
  type CaseResult,
  type CustomEvaluationResult,
  type SuiteEvaluationResult,
} from '../utils/codeRunner';
import { getHintText, getUiCopy, getWhyPatternText } from '../utils/hinglish';
import { getStarterCodeForLanguage } from '../utils/languageTemplates';

interface ProblemEditorViewProps {
  problem: Problem;
  language: SupportedLanguage;
  explanationLang: ExplanationLang;
  savedCodeByLang: Partial<Record<SupportedLanguage, string>>;
  hasNextProblem: boolean;
  streakDays: number;
  level: number;
  xp: number;
  tutorMode: 'gemini' | 'rule-based';
  onToggleExplanationLang: () => void;
  onLanguageChange: (language: SupportedLanguage) => void;
  onCodeChange: (problemId: string, language: SupportedLanguage, code: string) => void;
  getAuthToken?: () => Promise<string | null>;
  onStruggleDetected: (
    problemId: string,
    signal: 'failed_run' | 'used_solution',
  ) => void;
  onScheduleReview: (problemId: string, quality: ReviewQuality) => void;
  onAskTutor: (
    question: string,
    context: {
      code: string;
      language: SupportedLanguage;
      failingCase?: FailingCaseContext;
    },
  ) => Promise<ChatMessage>;
  onBackToMap: () => void;
  onBackToPattern: (patternId: string) => void;
  onProblemSolved: (
    problemId: string,
    xpReward: number,
    serverSync?: {
      synced?: boolean;
      awarded_xp?: number;
      xp?: number;
      weekly_xp?: number;
      solved_count?: number;
    },
  ) => void;
  onOpenNextProblem: () => void;
  onHintUsed: () => void;
  onFailedRunCountChange: (count: number) => void;
}

const LANGUAGE_META: Record<
  SupportedLanguage,
  { label: string; short: string; fileName: string }
> = {
  javascript: { label: 'JavaScript', short: 'JS', fileName: 'solution.js' },
  python: { label: 'Python', short: 'Py', fileName: 'solution.py' },
  cpp: { label: 'C++', short: 'C++', fileName: 'solution.cpp' },
  java: { label: 'Java', short: 'Java', fileName: 'Solution.java' },
};

export function ProblemEditorView({
  problem,
  language,
  explanationLang,
  savedCodeByLang,
  hasNextProblem,
  streakDays,
  level,
  xp,
  tutorMode,
  onToggleExplanationLang,
  onLanguageChange,
  onCodeChange,
  getAuthToken,
  onStruggleDetected,
  onScheduleReview,
  onAskTutor,
  onBackToMap,
  onBackToPattern,
  onProblemSolved,
  onOpenNextProblem,
  onHintUsed,
  onFailedRunCountChange,
}: ProblemEditorViewProps) {
  const uiCopy = getUiCopy(explanationLang);
  const [reviewRated, setReviewRated] = useState<ReviewQuality | null>(null);
  const [hiddenOutcome, setHiddenOutcome] = useState<{
    passed: number;
    total: number;
    allPassed: boolean;
  } | null>(null);
  const [submitBusy, setSubmitBusy] = useState(false);
  const initialCode =
    savedCodeByLang[language] ?? getStarterCodeForLanguage(problem, language);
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
  const [openedHints, setOpenedHints] = useState<boolean[]>([false, false]);
  const [whyOpen, setWhyOpen] = useState(true);
  const [pseudocodeRevealed, setPseudocodeRevealed] = useState(false);
  const [failedRuns, setFailedRuns] = useState(0);
  const [solutionLoaded, setSolutionLoaded] = useState(false);
  const [submitBanner, setSubmitBanner] = useState<string | null>(null);
  const [solveShared, setSolveShared] = useState(false);
  const [judgeProvider, setJudgeProvider] = useState<string | null>(null);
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
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorReply, setTutorReply] = useState<ChatMessage | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const runEpochRef = useRef(0);

  const visibleCases = problem.testCases;
  const hiddenCount = problem.hiddenCaseCount ?? 2;

  const prevLangRef = useRef(language);
  useEffect(() => {
    if (prevLangRef.current === language) return;
    prevLangRef.current = language;
    setCode(savedCodeByLang[language] ?? getStarterCodeForLanguage(problem, language));
    setCompileError(null);
    setSubmitBanner(null);
    setSubmitBusy(false);
    setHiddenOutcome(null);
    setCaseResults(
      problem.testCases.map((tc) => ({
        id: tc.id,
        status: tc.initialStatus ?? 'idle',
        actualDisplay: tc.initialStatus === 'pass' ? tc.expectedDisplay : '—',
        logs: [],
        runtimeMs: 0,
      })),
    );
  }, [language, problem, savedCodeByLang]);

  useEffect(() => {
    return () => {
      runEpochRef.current += 1;
    };
  }, []);

  useEffect(() => {
    onFailedRunCountChange(failedRuns);
    if (failedRuns === 2) {
      onStruggleDetected(problem.id, 'failed_run');
    }
  }, [failedRuns, onFailedRunCountChange, onStruggleDetected, problem.id]);

  const updateCode = (next: string) => {
    setCode(next);
    onCodeChange(problem.id, language, next);
  };

  const solutionUnlocked = failedRuns >= 3;
  const usedHintsCount =
    openedHints.filter(Boolean).length +
    (pseudocodeRevealed ? 1 : 0) +
    (solutionLoaded ? 1 : 0);

  const visibleAllPassed =
    caseResults.length > 0 && caseResults.every((c) => c.status === 'pass');
  const allCasesPassed =
    visibleAllPassed && (hiddenOutcome === null || hiddenOutcome.allPassed);

  const hiddenPassedCount = hiddenOutcome?.passed ?? 0;
  const hiddenAnyRun = hiddenOutcome !== null;
  const hiddenAllPassed = Boolean(hiddenOutcome?.allPassed);

  const lines = code.split('\n');
  const lineNumbers = lines.map((_, idx) => idx + 1).join('\n');

  const handleToggleHint = (idx: number) => {
    const wasOpen = openedHints[idx] ?? false;
    if (!wasOpen) {
      onHintUsed();
      trackEvent('hint_revealed', { problemId: problem.id, type: `hint_${idx + 1}` });
    }
    setOpenedHints((prev) => {
      const next = [...prev];
      next[idx] = !wasOpen;
      return next;
    });
  };

  const handleRevealPseudocode = () => {
    if (!pseudocodeRevealed) {
      onHintUsed();
      trackEvent('hint_revealed', { problemId: problem.id, type: 'pseudocode' });
    }
    setPseudocodeRevealed((prev) => !prev);
  };

  const handleLoadSolution = () => {
    if (!solutionUnlocked) return;
    if (language !== 'javascript') {
      onLanguageChange('javascript');
    }
    onCodeChange(problem.id, 'javascript', problem.solutionCode);
    setCode(problem.solutionCode);
    setSolutionLoaded(true);
    setCompileError(null);
    onStruggleDetected(problem.id, 'used_solution');
  };

  const executeRemoteSuite = useCallback(
    async (
      includeHidden: boolean,
    ): Promise<
      SuiteEvaluationResult & {
        provider?: string;
        busy?: boolean;
        cached?: boolean;
        serverSync?: {
          synced?: boolean;
          awarded_xp?: number;
          xp?: number;
          weekly_xp?: number;
          solved_count?: number;
        };
      }
    > => {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (getAuthToken) {
          const token = await getAuthToken();
          if (token) headers.Authorization = `Bearer ${token}`;
        }

        const res = await fetch('/api/execute', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            problemId: problem.id,
            language,
            code,
            includeHidden,
          }),
        });

        const contentType = res.headers.get('content-type') ?? '';
        const isJson = contentType.includes('application/json');

        // Plain Vite localhost dev has no /api/execute runtime (returns 404 HTML)
        const isLocalhost =
          typeof window !== 'undefined' &&
          (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        if (res.status === 404 && !isJson && isLocalhost && language === 'javascript') {
          const localOutcome = await runSolutionCodeInSandbox(
            code,
            problem.fnName,
            visibleCases,
            problem.compareMode ?? 'exact',
          );
          return { ...localOutcome, provider: 'web-worker-local' };
        }

        if (isJson) {
          const payload = (await res.json()) as SuiteEvaluationResult & {
            provider?: string;
            busy?: boolean;
            cached?: boolean;
            error?: string;
            serverSync?: {
              synced?: boolean;
              awarded_xp?: number;
              xp?: number;
              weekly_xp?: number;
              solved_count?: number;
            };
          };
          if (res.status === 503 || payload.busy) {
            return {
              allPassed: false,
              busy: true,
              provider: 'unavailable',
              compileError: payload.compileError || payload.error || 'Runner busy, try again in a minute',
              results: payload.results ?? [],
            };
          }
          if (!res.ok) {
            return {
              allPassed: false,
              busy: res.status === 429,
              compileError: payload.error || `Judge HTTP ${res.status}`,
              results: [],
            };
          }
          return payload;
        }

        throw new Error(`Judge HTTP ${res.status}`);
      } catch {
        return {
          allPassed: false,
          busy: true,
          provider: 'unavailable',
          compileError: 'Runner busy, try again in a minute',
          results: [],
        };
      }
    },
    [code, getAuthToken, language, problem.compareMode, problem.fnName, problem.id, visibleCases],
  );

  const handleRun = useCallback(async () => {
    if (isRunning) return false;
    const epoch = ++runEpochRef.current;
    setIsRunning(true);
    setSubmitBanner(null);
    setSubmitBusy(false);

    try {
      if (customMode) {
        let out: CustomEvaluationResult;
        if (language === 'javascript') {
          setJudgeProvider('web-worker');
          out = await runCustomInputInSandbox(code, problem.fnName, customArgsRaw);
        } else {
          const res = await fetch('/api/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              problemId: problem.id,
              language,
              code,
              customRawArgs: customArgsRaw,
            }),
          }).catch(() => null);
          if (!res) {
            out = {
              ok: false,
              outputDisplay: '—',
              logs: [],
              runtimeMs: 0,
              error: 'Runner busy, try again in a minute',
            };
          } else {
            const payload = (await res.json().catch(() => null)) as
              | (CustomEvaluationResult & { provider?: string; busy?: boolean })
              | null;
            if (!payload || res.status === 503 || payload.busy) {
              out = {
                ok: false,
                outputDisplay: '—',
                logs: [],
                runtimeMs: 0,
                error: payload?.error || 'Runner busy, try again in a minute',
              };
            } else {
              setJudgeProvider(payload.provider ?? 'judge0');
              out = payload;
            }
          }
        }
        if (runEpochRef.current !== epoch) return false;
        setCustomResult(out);
        return out.ok;
      }

      if (language === 'javascript') {
        setJudgeProvider('web-worker');
        const outcome = await runSolutionCodeInSandbox(
          code,
          problem.fnName,
          visibleCases,
          problem.compareMode ?? 'exact',
        );
        if (runEpochRef.current !== epoch) return false;
        setCaseResults(outcome.results);
        setCompileError(outcome.compileError ?? null);
        trackEvent('code_run', {
          problemId: problem.id,
          language,
          allPassed: outcome.allPassed,
          timedOut: Boolean(outcome.timedOut),
        });

        if (!outcome.allPassed) {
          setFailedRuns((prev) => prev + 1);
          const firstFail = outcome.results.find((r) => r.status === 'fail');
          if (firstFail) setSelectedCaseId(firstFail.id);
        } else {
          setSelectedCaseId(outcome.results[0]?.id ?? null);
        }
        return outcome.allPassed;
      }

      const remote = await executeRemoteSuite(false);
      if (runEpochRef.current !== epoch) return false;

      if (remote.busy) {
        setSubmitBusy(true);
        setSubmitBanner('Runner busy, try again in a minute');
        setCompileError(null);
        return false;
      }

      setJudgeProvider(remote.cached ? `${remote.provider ?? 'judge0'} (cached)` : remote.provider ?? 'judge0');
      if (remote.results.length > 0) {
        setCaseResults(remote.results);
      }
      setCompileError(remote.compileError ?? null);
      trackEvent('code_run', {
        problemId: problem.id,
        language,
        allPassed: remote.allPassed,
        timedOut: Boolean(remote.timedOut),
      });

      if (!remote.allPassed) {
        setFailedRuns((prev) => prev + 1);
        const firstFail = remote.results.find((r) => r.status === 'fail');
        if (firstFail) setSelectedCaseId(firstFail.id);
      } else {
        setSelectedCaseId(remote.results[0]?.id ?? null);
      }
      return remote.allPassed;
    } finally {
      if (runEpochRef.current === epoch) {
        setIsRunning(false);
      }
    }
  }, [
    code,
    customArgsRaw,
    customMode,
    executeRemoteSuite,
    isRunning,
    language,
    problem.compareMode,
    problem.fnName,
    problem.id,
    visibleCases,
  ]);

  const handleSubmit = useCallback(async () => {
    if (isRunning) return;
    const epoch = ++runEpochRef.current;
    setIsRunning(true);
    setCustomMode(false);
    setSubmitBusy(false);

    try {
      const outcome = await executeRemoteSuite(true);
      if (runEpochRef.current !== epoch) return;

      if (outcome.busy) {
        setSubmitBusy(true);
        setCompileError(null);
        setSubmitBanner('Runner busy, try again in a minute');
        return;
      }

      const providerLabel = outcome.provider ?? 'judge0';
      setJudgeProvider(outcome.cached ? `${providerLabel} (cached)` : providerLabel);

      const visibleIdSet = new Set(visibleCases.map((tc) => tc.id));
      const nextVisibleResults = visibleCases.map(
        (tc) =>
          outcome.results.find((r) => r.id === tc.id) ?? {
            id: tc.id,
            status: 'idle' as const,
            actualDisplay: '—',
            logs: [],
            runtimeMs: 0,
          },
      );
      const hiddenResList = outcome.results.filter((r) => !visibleIdSet.has(r.id));

      if (hiddenResList.length > 0) {
        const hPassed = hiddenResList.filter((r) => r.status === 'pass').length;
        setHiddenOutcome({
          passed: hPassed,
          total: hiddenResList.length,
          allPassed: hPassed === hiddenResList.length,
        });
      }

      setCaseResults(nextVisibleResults);
      setCompileError(outcome.compileError ?? null);

      const totalCases = outcome.results.length || visibleCases.length;
      const passedCount = outcome.results.filter((r) => r.status === 'pass').length;

      trackEvent('code_submit', {
        problemId: problem.id,
        language,
        allPassed: outcome.allPassed,
        passedCount,
        totalCount: totalCases,
        timedOut: Boolean(outcome.timedOut),
      });

      if (outcome.allPassed) {
        setSelectedCaseId(nextVisibleResults[0]?.id ?? null);
        const alreadySolved = problem.status === 'solved';
        const awarded =
          typeof outcome.serverSync?.awarded_xp === 'number'
            ? outcome.serverSync.awarded_xp
            : alreadySolved
              ? 0
              : problem.xpReward;
        onProblemSolved(problem.id, awarded, outcome.serverSync);
        setReviewRated('good');
        onScheduleReview(problem.id, 'good');
        setSubmitBanner(
          hiddenResList.length > 0
            ? awarded > 0
              ? `Accepted across all ${totalCases} cases (+${hiddenResList.length} hidden)! +${awarded} XP earned.`
              : `All ${totalCases} test cases (including ${hiddenResList.length} hidden) passed!`
            : `Verified visible test cases! +${awarded} XP.`,
        );
      } else {
        setFailedRuns((prev) => prev + 1);
        const firstVisibleFail = nextVisibleResults.find((r) => r.status === 'fail');
        if (firstVisibleFail) {
          setSelectedCaseId(firstVisibleFail.id);
        }
        setSubmitBanner(
          hiddenResList.length > 0
            ? `Passed ${passedCount}/${totalCases} cases (including hidden suite). Inspect failing logic below.`
            : 'Some test cases failed. Check the failing case below.',
        );
      }
    } finally {
      if (runEpochRef.current === epoch) {
        setIsRunning(false);
      }
    }
  }, [
    executeRemoteSuite,
    isRunning,
    language,
    onProblemSolved,
    onScheduleReview,
    problem.id,
    problem.status,
    problem.xpReward,
    visibleCases,
  ]);

  const handleSendTutorNudge = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || tutorLoading) return;
    setTutorLoading(true);
    const firstFail = caseResults.find((r) => r.status === 'fail');
    const failingTc = firstFail
      ? problem.testCases.find((tc) => tc.id === firstFail.id && !tc.hidden)
      : undefined;

    try {
      const reply = await onAskTutor(q, {
        code,
        language,
        failingCase:
          failingTc && firstFail
            ? {
                label: failingTc.label,
                inputDisplay: failingTc.inputDisplay,
                expectedDisplay: failingTc.expectedDisplay,
                actualDisplay: firstFail.actualDisplay,
                error: firstFail.error,
              }
            : undefined,
      });
      setTutorReply(reply);
      setTutorQuery('');
      trackEvent('tutor_asked', { problemId: problem.id, language, source: reply.source ?? 'rule-based' });
    } finally {
      setTutorLoading(false);
    }
  };

  const handleTutorFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSendTutorNudge(tutorQuery);
  };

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
      <header className="flex min-h-10 w-full shrink-0 flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex w-full min-w-0 items-center gap-3 sm:w-auto sm:flex-1 sm:gap-[14px]">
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
          <span className="shrink-0 text-[14px] leading-[18px] text-[#9A9AB5]">/</span>
          <span className="min-w-0 truncate text-[14px] font-semibold leading-[18px] text-[#F2F2FA]">
            {problem.title}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:gap-[10px]">
          <button
            type="button"
            onClick={onToggleExplanationLang}
            title="Toggle English / Hinglish explanations"
            className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] font-semibold leading-4 transition-colors sm:px-3 sm:py-2 sm:text-[12px] ${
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
          <div className="shrink-0 whitespace-nowrap rounded-full border border-[#00F0FF66] px-2.5 py-1.5 sm:px-[14px] sm:py-2">
            <span className="font-mono text-[12px] font-semibold leading-4 text-[#00F0FF] sm:text-[13px]">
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

          {/* Why This Pattern */}
          <div className="rounded-[14px] border border-[#00F0FF40] bg-[#00F0FF0D] px-4 py-3">
            <button
              type="button"
              onClick={() => setWhyOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between text-left"
            >
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#00F0FF]">
                {uiCopy.whyPatternLabel} · {problem.patternName.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] text-[#00F0FF]">
                {whyOpen ? 'HIDE' : 'SHOW'}
              </span>
            </button>
            {whyOpen && (
              <p className="mt-2 text-[13px] leading-5 text-[#D7D7E8]">
                {getWhyPatternText(problem, explanationLang)}
              </p>
            )}
          </div>

          {/* AI Hints & Live Gemini Tutor */}
          <div className="mt-auto flex flex-col gap-[10px] pt-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] leading-4 tracking-[0.1em] text-[#9A9AB5]">
                AI HINTS &amp; TUTOR
              </span>
              <span className="font-mono text-[11px] leading-[14px] text-[#9A9AB5]">
                {Math.min(4, usedHintsCount)} of 4 used
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-[14px] border border-[#FFFFFF17] bg-[#0A0A12] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.1em] text-[#00F0FF]">
                  {tutorMode === 'gemini' ? 'GEMINI 4 AI TUTOR' : 'CONTEXTUAL TUTOR'}
                </span>
                <button
                  type="button"
                  disabled={tutorLoading}
                  onClick={() =>
                    void handleSendTutorNudge(
                      'Check my current code and give me a pattern nudge without spoiling the full answer.',
                    )
                  }
                  className="cursor-pointer rounded-full border border-[#00F0FF66] bg-[#00F0FF14] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#00F0FF] hover:bg-[#00F0FF24] disabled:opacity-50"
                >
                  {tutorLoading ? 'Thinking...' : 'Nudge me on my code'}
                </button>
              </div>

              {tutorReply && (
                <div className="rounded-[10px] bg-[#FFFFFF0A] px-3 py-2 text-[13px] leading-5 text-[#F2F2FA]">
                  {tutorReply.text}
                </div>
              )}

              <form onSubmit={handleTutorFormSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={tutorQuery}
                  onChange={(e) => setTutorQuery(e.target.value)}
                  placeholder="Ask why your code fails or what invariant to maintain..."
                  className="min-w-0 flex-1 rounded-[8px] border border-[#FFFFFF17] bg-[#07070D] px-2.5 py-1.5 text-[12px] text-[#F2F2FA] placeholder:text-[#5C5C78] focus:border-[#00F0FF66] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={tutorLoading || !tutorQuery.trim()}
                  className="cursor-pointer rounded-[8px] bg-[#00F0FF] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#07070D] disabled:opacity-40"
                >
                  Ask
                </button>
              </form>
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
                    {isOpen
                      ? getHintText(hint, explanationLang)
                      : `Hint ${idx + 1}: Click to reveal`}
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
          {/* Editor Tabs & Language Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FFFFFF17] px-5 py-3">
            <div className="flex items-center gap-2">
              <div className="rounded-[8px] bg-[#00F0FF1F] px-3 py-1.5">
                <span className="font-mono text-[13px] leading-4 text-[#00F0FF]">
                  {LANGUAGE_META[language].fileName}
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
              {judgeProvider && (
                <span className="hidden rounded-full border border-[#FFFFFF17] px-2 py-0.5 font-mono text-[10px] text-[#9A9AB5] md:inline">
                  {judgeProvider}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Programming language"
                className="flex items-center rounded-full border border-[#FFFFFF17] bg-[#0A0A12] p-0.5"
              >
                {(Object.keys(LANGUAGE_META) as SupportedLanguage[]).map((langKey) => {
                  const active = langKey === language;
                  return (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => onLanguageChange(langKey)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        active
                          ? 'bg-[#00F0FF24] font-semibold text-[#00F0FF]'
                          : 'text-[#9A9AB5] hover:text-[#F2F2FA]'
                      }`}
                    >
                      {LANGUAGE_META[langKey].label}
                    </button>
                  );
                })}
              </div>
              <span className="hidden font-mono text-[11px] text-[#9A9AB5]/70 xl:inline">
                Ctrl+Enter Run
              </span>
              <button
                type="button"
                onClick={() => {
                  updateCode(getStarterCodeForLanguage(problem, language));
                  setCompileError(null);
                  setSubmitBanner(null);
                }}
                className="cursor-pointer font-mono text-[11px] leading-4 text-[#9A9AB5] transition-colors hover:text-[#F2F2FA]"
              >
                Reset
              </button>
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
              aria-label={`${LANGUAGE_META[language].label} solution editor`}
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
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={
                        submitBusy
                          ? 'text-[#FFB020]'
                          : allCasesPassed && !compileError
                            ? 'text-[#3DDC97]'
                            : 'text-[#FF6B7A]'
                      }
                    >
                      {submitBanner}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {allCasesPassed && !compileError && (
                        <button
                          type="button"
                          onClick={async () => {
                            trackEvent('share_clicked', { problemId: problem.id, language });
                            try {
                              await navigator.clipboard.writeText(
                                `Just solved "${problem.title}" (${problem.patternName}) in ${LANGUAGE_META[language].label} on PatternForge! Pattern recognition + hidden tests verified: https://patternforge-gilt.vercel.app`,
                              );
                              setSolveShared(true);
                              setTimeout(() => setSolveShared(false), 2000);
                            } catch {
                              // ignore clipboard restrictions
                            }
                          }}
                          className="cursor-pointer rounded-full border border-[#FF3DCB66] bg-[#FF3DCB14] px-3 py-1 font-sans text-[12px] font-semibold text-[#FF3DCB] transition-colors hover:bg-[#FF3DCB24]"
                        >
                          {solveShared ? 'Copied!' : 'Share Solve'}
                        </button>
                      )}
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
                  </div>
                  {allCasesPassed && !compileError && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="text-[#9A9AB5]">Spaced review:</span>
                      {(
                        [
                          { q: 'again', label: 'Again · 10m' },
                          { q: 'hard', label: 'Hard · 1d' },
                          { q: 'good', label: 'Good · 4d' },
                          { q: 'easy', label: 'Easy · 8d' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.q}
                          type="button"
                          onClick={() => {
                            setReviewRated(opt.q);
                            onScheduleReview(problem.id, opt.q);
                          }}
                          className={`cursor-pointer rounded-full border px-2.5 py-0.5 transition-colors ${
                            reviewRated === opt.q
                              ? 'border-[#00F0FF] bg-[#00F0FF24] text-[#00F0FF]'
                              : 'border-[#FFFFFF1F] text-[#9A9AB5] hover:text-[#F2F2FA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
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
              {visibleCases.map((tc) => {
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

              {hiddenCount > 0 && (
                <span
                  title="Evaluated on Submit — hidden inputs & outputs never ship to the browser"
                  className={`rounded-full border px-3 py-1.5 font-mono text-[12px] leading-4 ${
                    !hiddenAnyRun
                      ? 'border-[#FFFFFF17] text-[#9A9AB5]'
                      : hiddenAllPassed
                        ? 'border-[#3DDC9766] bg-[#3DDC9714] text-[#3DDC97]'
                        : 'border-[#FF6B7A66] bg-[#FF6B7A14] text-[#FF6B7A]'
                  }`}
                >
                  {hiddenOutcome
                    ? `Hidden ${hiddenPassedCount}/${hiddenOutcome.total} ${hiddenAllPassed ? '✓' : '✗'}`
                    : `${hiddenCount} Hidden`}
                </span>
              )}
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
