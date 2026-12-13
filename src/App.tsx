import { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import {
  INITIAL_CHAT_MESSAGES,
  PATTERN_NODES,
  PROBLEMS,
} from './data/patternForgeData';
import type { ChatMessage, NavTab, PatternNode, Problem, ViewMode } from './types';
import { LeaderboardView } from './views/LeaderboardView';
import { PatternMapView } from './views/PatternMapView';
import { PatternPageView } from './views/PatternPageView';
import { PracticeView } from './views/PracticeView';
import { ProblemEditorView } from './views/ProblemEditorView';

const STORAGE_KEY = 'patternforge_state_v1';
const BASELINE_SOLVED_COUNT = 42;
const INITIAL_SOLVED_IDS = PROBLEMS.filter((p) => p.status === 'solved').map((p) => p.id);

interface PersistedState {
  solvedIds: string[];
  codeByProblemId: Record<string, string>;
  xp: number;
  totalHintsUsed: number;
  fullSolutionUnlocked: boolean;
  chatMessages: ChatMessage[];
}

function loadPersistedState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.solvedIds)) return null;
    return {
      solvedIds: parsed.solvedIds,
      codeByProblemId: parsed.codeByProblemId ?? {},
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

function buildTutorReply(query: string, patternName: string): string {
  const q = query.toLowerCase();
  if (q.includes('shrink') || q.includes('while') || q.includes('left')) {
    return 'Hamesha `while` loop se left pointer shrink karo jab tak window valid na ho jaye — `if` sirf ek element hatata hai.';
  }
  if (q.includes('time') || q.includes('complexity') || q.includes('o(n)')) {
    return `${patternName} mein left aur right dono pointers sirf aage badhte hain, isliye total time O(n) rehta hai.`;
  }
  if (q.includes('map') || q.includes('set') || q.includes('hash')) {
    return 'Unique elements track karne ke liye `Set` use karo; frequency count chahiye (jaise anagram/window) to `Map` use karo.';
  }
  if (q.includes('hint') || q.includes('stuck') || q.includes('help')) {
    return `Pehle brute-force window likho, phir dekho kaunsi state incremental update ho sakti hai ${patternName} mein.`;
  }
  return `${patternName} ke liye invariant clear rakho: right expand karega, aur condition tootne par left tab tak shrink karega jab tak window valid ho.`;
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
  const [codeByProblemId, setCodeByProblemId] = useState<Record<string, string>>(
    () => saved?.codeByProblemId ?? {},
  );
  const [streakDays] = useState<number>(7);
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

  useEffect(() => {
    try {
      const payload: PersistedState = {
        solvedIds,
        codeByProblemId,
        xp,
        totalHintsUsed,
        fullSolutionUnlocked,
        chatMessages,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota failures
    }
  }, [solvedIds, codeByProblemId, xp, totalHintsUsed, fullSolutionUnlocked, chatMessages]);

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

  const extraSolvedCount = Math.max(
    0,
    solvedIds.filter((id) => !INITIAL_SOLVED_IDS.includes(id)).length,
  );
  const totalSolved = BASELINE_SOLVED_COUNT + extraSolvedCount;
  const level = Math.max(4, 1 + Math.floor(xp / 350));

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

  const handleSelectNavTab = (tab: NavTab) => {
    setView(tab);
  };

  const handleSelectPattern = (patternId: string) => {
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
      setActiveProblemId(candidate.id);
      setView('editor');
    }
  };

  const handleOpenProblem = (problemId: string) => {
    const prob = problems.find((p) => p.id === problemId);
    if (prob) {
      setSelectedPatternId(prob.patternId);
      setActiveProblemId(prob.id);
      setView('editor');
    }
  };

  const handleProblemSolved = (problemId: string, xpReward: number) => {
    setSolvedIds((prev) => (prev.includes(problemId) ? prev : [...prev, problemId]));
    if (xpReward > 0) {
      setXp((prev) => prev + xpReward);
    }
  };

  const handleHintUsed = () => {
    setTotalHintsUsed((prev) => prev + 1);
    setExtraHintsByPattern((prev) => ({
      ...prev,
      [activeProblem.patternId]: (prev[activeProblem.patternId] ?? 0) + 1,
    }));
  };

  const handleSendChat = (text: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };
    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'ai',
      text: buildTutorReply(text, activePattern.name),
    };
    setChatMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const handleResetProgress = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setSolvedIds(INITIAL_SOLVED_IDS);
    setCodeByProblemId({});
    setXp(1240);
    setTotalHintsUsed(11);
    setExtraHintsByPattern({});
    setFullSolutionUnlocked(false);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setSelectedPatternId('sliding-window');
    setActiveProblemId('longest-substring-without-repeating');
  };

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
        {view !== 'editor' && (
          <Navbar
            activeTab={currentNavTab}
            onSelectTab={handleSelectNavTab}
            streakDays={streakDays}
            level={level}
            xp={xp}
            onResetProgress={handleResetProgress}
          />
        )}

        {view === 'map' && (
          <PatternMapView
            patterns={patterns}
            problems={problems}
            selectedPatternId={selectedPatternId}
            streakDays={streakDays}
            totalSolved={totalSolved}
            totalHintsUsed={totalHintsUsed}
            fullSolutionUnlocked={fullSolutionUnlocked}
            chatMessages={chatMessages}
            onSendChat={handleSendChat}
            onSelectPattern={handleSelectPattern}
            onResumePattern={handleResumePattern}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {view === 'patterns' && (
          <PatternPageView
            pattern={activePattern}
            patterns={patterns}
            problems={problems}
            streakDays={streakDays}
            onSelectPattern={(id) => setSelectedPatternId(id)}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {view === 'practice' && (
          <PracticeView
            problems={problems}
            patterns={patterns}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {view === 'leaderboard' && (
          <LeaderboardView
            userSolvedCount={totalSolved}
            userStreakDays={streakDays}
            userXp={xp}
          />
        )}

        {view === 'editor' && (
          <ProblemEditorView
            key={activeProblem.id}
            problem={activeProblem}
            savedCode={codeByProblemId[activeProblem.id]}
            hasNextProblem={nextProblemCandidate !== null}
            streakDays={streakDays}
            level={level}
            xp={xp}
            onCodeChange={(pid, next) =>
              setCodeByProblemId((prev) => ({ ...prev, [pid]: next }))
            }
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
      </div>
    </div>
  );
}

export default App;
