import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { FunnelModal } from './components/FunnelModal';
import { Navbar } from './components/Navbar';
import { PatternRecognitionGate } from './components/PatternRecognitionGate';
import {
  INITIAL_CHAT_MESSAGES,
  PATTERN_NODES,
  PROBLEMS,
} from './data/patternForgeData';
import {
  fetchUserCloudState,
  isSupabaseConfigured,
  supabase,
  syncUserCode,
} from './lib/supabase';
import type {
  ChatMessage,
  ExplanationLang,
  NavTab,
  PatternAccuracyStats,
  PatternNode,
  Problem,
  ReviewQuality,
  SpacedReviewEntry,
  SupportedLanguage,
  UserProfile,
  ViewMode,
} from './types';
import { getWhyPatternText } from './utils/hinglish';
import { getStarterCodeForLanguage } from './utils/languageTemplates';
import { initAnalytics, trackEvent } from './utils/analytics';
import {
  applyPatternGuess,
  createEmptyAccuracyStats,
  getAccuracyPercentage,
} from './utils/patternRecognition';
import {
  createInitialReviews,
  getDueReviews,
  recordReviewOutcome,
  recordStruggleEvent,
} from './utils/spacedRepetition';
import { LeaderboardView } from './views/LeaderboardView';
import { PatternMapView } from './views/PatternMapView';
import { PatternPageView } from './views/PatternPageView';
import { PracticeView } from './views/PracticeView';
import { ProblemEditorView } from './views/ProblemEditorView';

const STORAGE_KEY = 'patternforge_state_v2';
const LEGACY_STORAGE_KEY = 'patternforge_state_v1';
const INITIAL_SOLVED_IDS = PROBLEMS.filter((p) => p.status === 'solved').map((p) => p.id);

export interface FailingCaseContext {
  label: string;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay?: string;
  error?: string;
}

interface PersistedState {
  solvedIds: string[];
  codeByKey: Record<string, string>;
  language: SupportedLanguage;
  explanationLang: ExplanationLang;
  quizGateEnabled: boolean;
  accuracyStats: PatternAccuracyStats;
  reviewsByProblemId: Record<string, SpacedReviewEntry>;
  xp: number;
  totalHintsUsed: number;
  fullSolutionUnlocked: boolean;
  chatMessages: ChatMessage[];
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      codeByProblemId?: Record<string, string>;
    };
    if (!Array.isArray(parsed.solvedIds)) return null;

    const codeByKey: Record<string, string> = { ...(parsed.codeByKey ?? {}) };
    if (parsed.codeByProblemId) {
      for (const [pid, code] of Object.entries(parsed.codeByProblemId)) {
        if (!codeByKey[`${pid}:javascript`]) {
          codeByKey[`${pid}:javascript`] = code;
        }
      }
    }

    return {
      solvedIds: parsed.solvedIds,
      codeByKey,
      language: parsed.language ?? 'javascript',
      explanationLang: parsed.explanationLang ?? 'hinglish',
      quizGateEnabled:
        typeof parsed.quizGateEnabled === 'boolean' ? parsed.quizGateEnabled : true,
      accuracyStats: parsed.accuracyStats ?? createEmptyAccuracyStats(),
      reviewsByProblemId: parsed.reviewsByProblemId ?? createInitialReviews(PROBLEMS),
      xp: typeof parsed.xp === 'number' ? parsed.xp : 1240,
      totalHintsUsed: typeof parsed.totalHintsUsed === 'number' ? parsed.totalHintsUsed : 11,
      fullSolutionUnlocked: Boolean(parsed.fullSolutionUnlocked),
      chatMessages:
        Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
          ? parsed.chatMessages
          : INITIAL_CHAT_MESSAGES,
    };
  } catch {
    return null;
  }
}

function buildTutorReply(
  query: string,
  problem: Problem,
  explanationLang: ExplanationLang,
): string {
  const q = query.toLowerCase();
  const insight = getWhyPatternText(problem, explanationLang);
  if (explanationLang === 'hinglish') {
    if (q.includes('shrink') || q.includes('while') || q.includes('left')) {
      return `"${problem.title}" (${problem.patternName}) mein hamesha \`while\` loop se left pointer shrink karo jab tak invariant wapas valid na ho — single \`if\` sirf ek step hatata hai.`;
    }
    if (q.includes('time') || q.includes('complexity') || q.includes('o(n)')) {
      return `${problem.patternName}: ${insight}`;
    }
    return `${problem.patternName} focus (${problem.title}): ${insight}`;
  }
  if (q.includes('shrink') || q.includes('while') || q.includes('left')) {
    return `For "${problem.title}" (${problem.patternName}), shrink with a \`while\` loop until the invariant holds again — a single \`if\` only removes one element.`;
  }
  if (q.includes('time') || q.includes('complexity') || q.includes('o(n)')) {
    return `${problem.patternName} focus: ${insight}`;
  }
  return `${problem.patternName} insight for ${problem.title}: ${insight}`;
}

function derivePatterns(basePatterns: PatternNode[], problems: Problem[]): PatternNode[] {
  // First compute raw solved/total per pattern from live problems list
  const statsByPattern = new Map<string, { solved: number; total: number }>();
  for (const pat of basePatterns) {
    const list = problems.filter((p) => p.patternId === pat.id);
    if (list.length > 0) {
      statsByPattern.set(pat.id, {
        solved: list.filter((p) => p.status === 'solved').length,
        total: list.length,
      });
    } else {
      statsByPattern.set(pat.id, {
        solved: pat.solvedCount,
        total: pat.totalProblems,
      });
    }
  }

  // Two-pass unlock resolution so newly completed patterns unlock downstream nodes
  const statusMap = new Map<string, PatternNode['status']>();
  for (const pat of basePatterns) {
    const stats = statsByPattern.get(pat.id)!;
    if (stats.total > 0 && stats.solved >= stats.total) {
      statusMap.set(pat.id, 'done');
    } else if (pat.status !== 'locked') {
      statusMap.set(pat.id, pat.status);
    } else {
      statusMap.set(pat.id, 'locked');
    }
  }

  for (const pat of basePatterns) {
    if (statusMap.get(pat.id) === 'locked' && pat.prerequisites.length > 0) {
      const prereqsDone = pat.prerequisites.every((req) => statusMap.get(req) === 'done');
      if (prereqsDone) {
        statusMap.set(pat.id, 'in_progress');
      }
    }
  }

  return basePatterns.map((pat) => {
    const stats = statsByPattern.get(pat.id)!;
    return {
      ...pat,
      solvedCount: stats.solved,
      totalProblems: stats.total,
      status: statusMap.get(pat.id) ?? pat.status,
    };
  });
}

export function App() {
  const saved = useMemo(() => loadPersistedState(), []);

  const [view, setView] = useState<ViewMode>('map');
  const [selectedPatternId, setSelectedPatternId] = useState<string>('sliding-window');
  const [activeProblemId, setActiveProblemId] = useState<string>(
    'longest-substring-without-repeating',
  );
  const [solvedIds, setSolvedIds] = useState<string[]>(
    () => saved?.solvedIds ?? INITIAL_SOLVED_IDS,
  );
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>(
    () => saved?.codeByKey ?? {},
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    () => saved?.language ?? 'javascript',
  );
  const [explanationLang, setExplanationLang] = useState<ExplanationLang>(
    () => saved?.explanationLang ?? 'hinglish',
  );
  const [quizGateEnabled, setQuizGateEnabled] = useState<boolean>(
    () => saved?.quizGateEnabled ?? true,
  );
  const [accuracyStats, setAccuracyStats] = useState<PatternAccuracyStats>(
    () => saved?.accuracyStats ?? createEmptyAccuracyStats(),
  );
  const [reviewsByProblemId, setReviewsByProblemId] = useState<
    Record<string, SpacedReviewEntry>
  >(() => saved?.reviewsByProblemId ?? createInitialReviews(PROBLEMS));
  const [guessedSessionIds, setGuessedSessionIds] = useState<Record<string, boolean>>({});
  const [activeQuiz, setActiveQuiz] = useState<{
    mode: 'gate' | 'drill';
    problemId: string;
    drillIds: string[];
    drillIndex: number;
  } | null>(null);
  const [streakDays, setStreakDays] = useState<number>(7);
  const [xp, setXp] = useState<number>(() => saved?.xp ?? 1240);
  const [totalHintsUsed, setTotalHintsUsed] = useState<number>(
    () => saved?.totalHintsUsed ?? 11,
  );
  const [extraHintsByPattern, setExtraHintsByPattern] = useState<Record<string, number>>({});
  const [fullSolutionUnlocked, setFullSolutionUnlocked] = useState<boolean>(
    () => saved?.fullSolutionUnlocked ?? false,
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    () => saved?.chatMessages ?? INITIAL_CHAT_MESSAGES,
  );
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorMode, setTutorMode] = useState<'gemini' | 'rule-based'>('rule-based');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [funnelModalOpen, setFunnelModalOpen] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('funnel') === '1',
  );

  const hydrateFromCloud = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) return;
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) {
      setUserProfile(null);
      return;
    }
    const cloud = await fetchUserCloudState(user.id, user.email);
    if (!cloud) return;
    setUserProfile(cloud.profile);
    setXp(cloud.profile.xp);
    setStreakDays(cloud.profile.streakDays);
    setTotalHintsUsed(cloud.profile.hintsUsed);
    if (cloud.solvedIds.length > 0) {
      setSolvedIds((prev) => Array.from(new Set([...prev, ...cloud.solvedIds])));
    }
    if (Object.keys(cloud.codeByKey).length > 0) {
      setCodeByKey((prev) => ({ ...prev, ...cloud.codeByKey }));
    }
  }, []);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    void hydrateFromCloud();
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void hydrateFromCloud();
      } else {
        setUserProfile(null);
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [hydrateFromCloud]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        solvedIds,
        codeByKey,
        language,
        explanationLang,
        quizGateEnabled,
        accuracyStats,
        reviewsByProblemId,
        xp,
        totalHintsUsed,
        fullSolutionUnlocked,
        chatMessages,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota failures
    }
  }, [
    solvedIds,
    codeByKey,
    language,
    explanationLang,
    quizGateEnabled,
    accuracyStats,
    reviewsByProblemId,
    xp,
    totalHintsUsed,
    fullSolutionUnlocked,
    chatMessages,
  ]);

  const problems = useMemo<Problem[]>(
    () =>
      PROBLEMS.map((p) => {
        if (solvedIds.includes(p.id)) {
          return { ...p, status: 'solved' };
        }
        return {
          ...p,
          status: p.status === 'solved' ? 'unsolved' : p.status,
        };
      }),
    [solvedIds],
  );

  const patterns = useMemo<PatternNode[]>(() => {
    const base = PATTERN_NODES.map((pat) => ({
      ...pat,
      hintsUsed: Math.min(pat.totalHints, pat.hintsUsed + (extraHintsByPattern[pat.id] ?? 0)),
    }));
    return derivePatterns(base, problems);
  }, [extraHintsByPattern, problems]);

  const totalSolved = solvedIds.length;
  const level = Math.max(1, 1 + Math.floor(xp / 350));

  const activePattern = useMemo(
    () => patterns.find((p) => p.id === selectedPatternId) ?? patterns[3],
    [patterns, selectedPatternId],
  );

  const activeProblem = useMemo(
    () => problems.find((p) => p.id === activeProblemId) ?? problems[0],
    [problems, activeProblemId],
  );

  const nextProblemCandidate = useMemo(() => {
    const samePatternNext = problems.find(
      (p) =>
        p.patternId === activeProblem.patternId &&
        p.id !== activeProblem.id &&
        p.status !== 'solved',
    );
    if (samePatternNext) return samePatternNext;

    const unlockedPatternIds = new Set(
      patterns.filter((pat) => pat.status !== 'locked').map((pat) => pat.id),
    );
    return (
      problems.find(
        (p) =>
          p.id !== activeProblem.id &&
          unlockedPatternIds.has(p.patternId) &&
          p.status !== 'solved',
      ) ?? null
    );
  }, [activeProblem.id, activeProblem.patternId, patterns, problems]);

  const dueReviews = useMemo(
    () => getDueReviews(reviewsByProblemId),
    [reviewsByProblemId],
  );

  const handleSelectNavTab = (tab: NavTab) => {
    trackEvent('tab_viewed', { tab });
    setActiveQuiz(null);
    setView(tab);
  };

  const handleSelectPattern = (patternId: string) => {
    trackEvent('pattern_selected', { patternId });
    setActiveQuiz(null);
    setSelectedPatternId(patternId);
    setView('patterns');
  };

  const handleResumePattern = (patternId: string) => {
    setSelectedPatternId(patternId);
    const candidate =
      problems.find((p) => p.patternId === patternId && p.status === 'resume') ??
      problems.find((p) => p.patternId === patternId && p.status === 'unsolved') ??
      problems.find((p) => p.patternId === patternId) ??
      problems[0];
    if (candidate) {
      handleOpenProblem(candidate.id);
    }
  };

  const handleOpenProblem = (problemId: string, skipQuiz = false) => {
    const prob = problems.find((p) => p.id === problemId);
    if (!prob) return;
    setSelectedPatternId(prob.patternId);
    setActiveProblemId(prob.id);

    const shouldQuiz =
      quizGateEnabled &&
      !skipQuiz &&
      prob.status !== 'solved' &&
      !guessedSessionIds[prob.id];

    if (shouldQuiz) {
      trackEvent('pattern_quiz_shown', { problemId: prob.id, patternId: prob.patternId, mode: 'gate' });
      setActiveQuiz({
        mode: 'gate',
        problemId: prob.id,
        drillIds: [prob.id],
        drillIndex: 0,
      });
    } else {
      trackEvent('editor_opened', { problemId: prob.id, patternId: prob.patternId, language });
      setActiveQuiz(null);
      setView('editor');
    }
  };

  const handleStartPatternDrill = (candidateIds?: string[]) => {
    const pool =
      candidateIds && candidateIds.length > 0
        ? candidateIds
        : problems.filter((p) => p.status !== 'solved').map((p) => p.id);
    const source = pool.length > 0 ? pool : problems.map((p) => p.id);
    const stride = Math.max(1, Math.floor(source.length / 8));
    const picked: string[] = [];
    for (let i = 0; i < source.length && picked.length < 8; i += stride) {
      picked.push(source[i]);
    }
    if (picked.length === 0) return;
    trackEvent('pattern_quiz_shown', { problemId: picked[0], mode: 'drill', count: picked.length });
    setActiveQuiz({
      mode: 'drill',
      problemId: picked[0],
      drillIds: picked,
      drillIndex: 0,
    });
  };

  const handlePatternGuess = (prob: Problem, _chosenPatternId: string, isCorrect: boolean) => {
    trackEvent('pattern_quiz_answered', {
      problemId: prob.id,
      patternId: prob.patternId,
      isCorrect,
      mode: activeQuiz?.mode ?? 'gate',
    });
    setAccuracyStats((prev) => applyPatternGuess(prev, prob.patternId, isCorrect));
    setGuessedSessionIds((prev) => ({ ...prev, [prob.id]: true }));
    if (isCorrect) {
      setXp((prev) => prev + 15);
    } else {
      setReviewsByProblemId((prev) => recordStruggleEvent(prev, prob.id, 'wrong_pattern'));
    }
  };

  const handleStruggleDetected = useCallback(
    (problemId: string, signal: 'failed_run' | 'used_solution') => {
      setReviewsByProblemId((prev) => recordStruggleEvent(prev, problemId, signal));
    },
    [],
  );

  const handleScheduleReview = useCallback((problemId: string, quality: ReviewQuality) => {
    setReviewsByProblemId((prev) => recordReviewOutcome(prev, problemId, quality));
  }, []);

  const handleProblemSolved = (
    problemId: string,
    xpReward: number,
    serverSync?: {
      synced?: boolean;
      awarded_xp?: number;
      xp?: number;
      weekly_xp?: number;
      solved_count?: number;
    },
  ) => {
    const nextSolvedIds = solvedIds.includes(problemId) ? solvedIds : [...solvedIds, problemId];
    setSolvedIds(nextSolvedIds);

    if (serverSync?.synced) {
      if (typeof serverSync.xp === 'number') setXp(serverSync.xp);
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              xp: typeof serverSync.xp === 'number' ? serverSync.xp : prev.xp,
              weeklyXp:
                typeof serverSync.weekly_xp === 'number' ? serverSync.weekly_xp : prev.weeklyXp,
              solvedCount:
                typeof serverSync.solved_count === 'number'
                  ? serverSync.solved_count
                  : nextSolvedIds.length,
            }
          : prev,
      );
      return;
    }

    if (xpReward > 0) {
      setXp((prev) => prev + xpReward);
    }
  };

  const handleHintUsed = () => {
    const nextHints = totalHintsUsed + 1;
    setTotalHintsUsed(nextHints);
    setExtraHintsByPattern((prev) => ({
      ...prev,
      [activeProblem.patternId]: (prev[activeProblem.patternId] ?? 0) + 1,
    }));
  };

  const handleSendChat = useCallback(
    async (
      text: string,
      options?: {
        code?: string;
        language?: SupportedLanguage;
        failingCase?: FailingCaseContext;
      },
    ): Promise<ChatMessage> => {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text,
      };
      setChatMessages((prev) => [...prev, userMsg]);
      setTutorBusy(true);

      const codeContext =
        options?.code ??
        codeByKey[`${activeProblem.id}:${options?.language ?? language}`] ??
        getStarterCodeForLanguage(activeProblem, options?.language ?? language);

      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (supabase) {
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session?.access_token) {
            headers.Authorization = `Bearer ${sessionData.session.access_token}`;
          }
        }
        const res = await fetch('/api/tutor', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            question: text,
            history: chatMessages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
            problem: {
              id: activeProblem.id,
              title: activeProblem.title,
              patternName: activeProblem.patternName,
              difficulty: activeProblem.difficulty,
              description: activeProblem.description,
              whyPattern: activeProblem.whyPattern,
            },
            language: options?.language ?? language,
            explanationLang,
            code: codeContext,
            failingCase: options?.failingCase,
          }),
        });
        if (res.ok) {
          const payload = (await res.json()) as {
            reply?: string | null;
            source?: 'gemini' | 'rule-based';
          };
          if (payload.reply && payload.source === 'gemini') {
            setTutorMode('gemini');
            const aiMsg: ChatMessage = {
              id: `a-${Date.now() + 1}`,
              sender: 'ai',
              text: payload.reply,
              source: 'gemini',
            };
            setChatMessages((prev) => [...prev, aiMsg]);
            return aiMsg;
          }
        }
      } catch {
        // Offline / local vite dev without serverless backend -> fall back cleanly
      } finally {
        setTutorBusy(false);
      }

      setTutorMode('rule-based');
      const fallbackMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        sender: 'ai',
        text: buildTutorReply(text, activeProblem, explanationLang),
        source: 'rule-based',
      };
      setChatMessages((prev) => [...prev, fallbackMsg]);
      return fallbackMsg;
    },
    [activeProblem, chatMessages, codeByKey, explanationLang, language],
  );

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUserProfile(null);
  };

  const handleResetProgress = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    setSolvedIds(INITIAL_SOLVED_IDS);
    setCodeByKey({});
    setAccuracyStats(createEmptyAccuracyStats());
    setReviewsByProblemId(createInitialReviews(PROBLEMS));
    setGuessedSessionIds({});
    setActiveQuiz(null);
    setXp(1240);
    setTotalHintsUsed(11);
    setExtraHintsByPattern({});
    setFullSolutionUnlocked(false);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setSelectedPatternId('sliding-window');
    setActiveProblemId('longest-substring-without-repeating');
  };

  const toggleExplanationLang = () =>
    setExplanationLang((prev) => {
      const next = prev === 'hinglish' ? 'en' : 'hinglish';
      trackEvent('explanation_lang_toggled', { next });
      return next;
    });

  const [shareCopied, setShareCopied] = useState(false);

  const handleShareProgress = async () => {
    const shareText = `Practicing DSA patterns on PatternForge (${totalSolved}/${problems.length} solved, Lv ${level}, ${streakDays}d streak) — Web Worker runner, Hinglish mode, and pattern quiz before coding: https://patternforge-gilt.vercel.app`;
    trackEvent('share_clicked', { totalSolved, streakDays });
    try {
      await navigator.clipboard.writeText(shareText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // clipboard fallback unavailable
    }
  };

  const quizProblem = activeQuiz
    ? problems.find((p) => p.id === activeQuiz.problemId) ?? activeProblem
    : null;

  const currentNavTab: NavTab = view === 'editor' ? 'patterns' : view;

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#07070D] px-5 py-6 sm:px-10 sm:py-7">
      {/* Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className={`pf-glow-cyan pointer-events-none absolute rounded-full ${
          view === 'patterns'
            ? '-top-[260px] left-[420px] h-[600px] w-[600px]'
            : '-left-[200px] -top-[220px] h-[700px] w-[700px]'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pf-glow-magenta pointer-events-none absolute rounded-full ${
          view === 'editor'
            ? '-right-[220px] top-[300px] h-[700px] w-[700px]'
            : view === 'patterns'
              ? '-right-[220px] top-[380px] h-[700px] w-[700px]'
              : '-right-[220px] top-[80px] h-[700px] w-[700px]'
        }`}
      />

      <div className="mx-auto flex min-h-[calc(100vh-56px)] w-full max-w-[1360px] flex-1 flex-col gap-6">
        {view !== 'editor' && !activeQuiz && (
          <Navbar
            activeTab={currentNavTab}
            onSelectTab={handleSelectNavTab}
            streakDays={streakDays}
            level={level}
            xp={xp}
            explanationLang={explanationLang}
            onToggleExplanationLang={toggleExplanationLang}
            userProfile={userProfile}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={() => void handleSignOut()}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeQuiz && quizProblem && (
          <PatternRecognitionGate
            key={`${activeQuiz.mode}:${quizProblem.id}`}
            mode={activeQuiz.mode}
            problem={quizProblem}
            patterns={patterns}
            explanationLang={explanationLang}
            accuracyStats={accuracyStats}
            drillIndex={activeQuiz.drillIndex}
            drillTotal={activeQuiz.drillIds.length}
            onToggleExplanationLang={toggleExplanationLang}
            onGuess={handlePatternGuess}
            onProceedToEditor={() => {
              if (!guessedSessionIds[quizProblem.id]) {
                trackEvent('pattern_quiz_skipped', { problemId: quizProblem.id, patternId: quizProblem.patternId });
              }
              trackEvent('editor_opened', { problemId: quizProblem.id, patternId: quizProblem.patternId, language });
              setSelectedPatternId(quizProblem.patternId);
              setActiveProblemId(quizProblem.id);
              setActiveQuiz(null);
              setView('editor');
            }}
            onNextDrill={() => {
              const nextIdx = activeQuiz.drillIndex + 1;
              if (nextIdx >= activeQuiz.drillIds.length) {
                setActiveQuiz(null);
              } else {
                setActiveQuiz({
                  ...activeQuiz,
                  problemId: activeQuiz.drillIds[nextIdx],
                  drillIndex: nextIdx,
                });
              }
            }}
            onClose={() => setActiveQuiz(null)}
          />
        )}

        {!activeQuiz && view === 'map' && (
          <PatternMapView
            patterns={patterns}
            problems={problems}
            selectedPatternId={selectedPatternId}
            streakDays={streakDays}
            totalSolved={totalSolved}
            totalProblemsCount={problems.length}
            totalHintsUsed={totalHintsUsed}
            fullSolutionUnlocked={fullSolutionUnlocked}
            chatMessages={chatMessages}
            tutorMode={tutorMode}
            tutorBusy={tutorBusy}
            userDisplayName={userProfile?.displayName}
            explanationLang={explanationLang}
            accuracyStats={accuracyStats}
            dueReviews={dueReviews}
            onStartPatternDrill={() => handleStartPatternDrill()}
            onSendChat={(text) => {
              void handleSendChat(text);
            }}
            onSelectPattern={handleSelectPattern}
            onResumePattern={handleResumePattern}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {!activeQuiz && view === 'patterns' && (
          <PatternPageView
            pattern={activePattern}
            patterns={patterns}
            problems={problems}
            streakDays={streakDays}
            explanationLang={explanationLang}
            onSelectPattern={(id) => setSelectedPatternId(id)}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {!activeQuiz && view === 'practice' && (
          <PracticeView
            problems={problems}
            patterns={patterns}
            explanationLang={explanationLang}
            dueReviews={dueReviews}
            accuracyStats={accuracyStats}
            quizGateEnabled={quizGateEnabled}
            onToggleQuizGate={() => setQuizGateEnabled((prev) => !prev)}
            onStartPatternDrill={handleStartPatternDrill}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {!activeQuiz && view === 'leaderboard' && (
          <LeaderboardView
            userSolvedCount={totalSolved}
            userStreakDays={streakDays}
            userXp={xp}
            explanationLang={explanationLang}
            userProfile={userProfile}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {!activeQuiz && view === 'editor' && (
          <ProblemEditorView
            key={activeProblem.id}
            problem={activeProblem}
            language={language}
            explanationLang={explanationLang}
            savedCodeByLang={{
              javascript: codeByKey[`${activeProblem.id}:javascript`],
              python: codeByKey[`${activeProblem.id}:python`],
              cpp: codeByKey[`${activeProblem.id}:cpp`],
              java: codeByKey[`${activeProblem.id}:java`],
            }}
            hasNextProblem={nextProblemCandidate !== null}
            streakDays={streakDays}
            level={level}
            xp={xp}
            tutorMode={tutorMode}
            onToggleExplanationLang={toggleExplanationLang}
            onLanguageChange={(nextLang) => setLanguage(nextLang)}
            onCodeChange={(pid, lang, next) => {
              setCodeByKey((prev) => ({ ...prev, [`${pid}:${lang}`]: next }));
              if (userProfile) {
                void syncUserCode(userProfile.id, pid, lang, next);
              }
            }}
            getAuthToken={async () => {
              if (!supabase) return null;
              const { data } = await supabase.auth.getSession();
              return data.session?.access_token ?? null;
            }}
            onStruggleDetected={handleStruggleDetected}
            onScheduleReview={handleScheduleReview}
            onAskTutor={(q, ctx) => handleSendChat(q, ctx)}
            onBackToMap={() => setView('map')}
            onBackToPattern={(pid) => {
              setSelectedPatternId(pid);
              setView('patterns');
            }}
            onProblemSolved={handleProblemSolved}
            onOpenNextProblem={() => {
              if (nextProblemCandidate) {
                handleOpenProblem(nextProblemCandidate.id);
              }
            }}
            onHintUsed={handleHintUsed}
            onFailedRunCountChange={(count) => {
              if (count >= 3) setFullSolutionUnlocked(true);
            }}
          />
        )}
        {!activeQuiz && view !== 'editor' && (
          <footer className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#FFFFFF12] pt-4 font-mono text-[11px] text-[#9A9AB5]">
            <div className="flex flex-wrap items-center gap-3">
              <span>PatternForge · Open Source (MIT)</span>
              <a
                href="https://github.com/LENGND123/patternforge"
                target="_blank"
                rel="noreferrer"
                className="text-[#00F0FF] hover:underline"
              >
                GitHub
              </a>
              <a
                href="https://github.com/LENGND123/patternforge/issues/new/choose"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F2F2FA]"
              >
                Report Bug / Suggest Problem
              </a>
              <a
                href="https://github.com/LENGND123/patternforge/labels/good%20first%20issue"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F2F2FA]"
              >
                Good First Issues
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFunnelModalOpen(true)}
                className="cursor-pointer rounded-full border border-[#FFFFFF1A] bg-[#FFFFFF08] px-3 py-1 text-[11px] text-[#9A9AB5] transition-colors hover:border-[#00F0FF66] hover:text-[#F2F2FA]"
              >
                Funnel Stats
              </button>
              <button
                type="button"
                onClick={() => void handleShareProgress()}
                className="cursor-pointer rounded-full border border-[#FFFFFF1A] bg-[#FFFFFF08] px-3 py-1 text-[11px] text-[#F2F2FA] transition-colors hover:border-[#00F0FF66] hover:text-[#00F0FF]"
              >
                {shareCopied ? 'Copied invite + stats!' : 'Share Progress'}
              </button>
            </div>
          </footer>
        )}
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={() => {
          void hydrateFromCloud();
        }}
      />

      <FunnelModal
        open={funnelModalOpen}
        onClose={() => setFunnelModalOpen(false)}
        totalSolved={totalSolved}
        totalProblems={problems.length}
        accuracyPct={getAccuracyPercentage(accuracyStats)}
        quizAttempts={accuracyStats.attempts}
      />
    </div>
  );
}

export default App;
