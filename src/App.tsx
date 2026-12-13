import { useMemo, useState } from 'react';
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

export function App() {
  const [view, setView] = useState<ViewMode>('map');
  const [selectedPatternId, setSelectedPatternId] = useState<string>('sliding-window');
  const [activeProblemId, setActiveProblemId] = useState<string>(
    'longest-substring-without-repeating',
  );
  const [problems, setProblems] = useState<Problem[]>(PROBLEMS);
  const [patterns, setPatterns] = useState<PatternNode[]>(PATTERN_NODES);
  const [streakDays] = useState<number>(7);
  const [xp, setXp] = useState<number>(1240);
  const [totalSolved, setTotalSolved] = useState<number>(42);
  const [totalHintsUsed, setTotalHintsUsed] = useState<number>(11);
  const [fullSolutionUnlocked, setFullSolutionUnlocked] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  const level = Math.max(4, 1 + Math.floor(xp / 350));

  const activePattern = useMemo(
    () => patterns.find((p) => p.id === selectedPatternId) ?? patterns[3],
    [patterns, selectedPatternId],
  );

  const activeProblem = useMemo(
    () => problems.find((p) => p.id === activeProblemId) ?? problems[0],
    [problems, activeProblemId],
  );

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
    let newlySolvedPatternId: string | null = null;
    setProblems((prev) =>
      prev.map((p) => {
        if (p.id !== problemId) return p;
        if (p.status !== 'solved') {
          newlySolvedPatternId = p.patternId;
        }
        return { ...p, status: 'solved' };
      }),
    );

    if (xpReward > 0) {
      setXp((prev) => prev + xpReward);
      setTotalSolved((prev) => prev + 1);
    }

    if (newlySolvedPatternId) {
      const targetPid = newlySolvedPatternId;
      setPatterns((prev) =>
        prev.map((pat) => {
          if (pat.id !== targetPid) return pat;
          const nextSolved = Math.min(pat.totalProblems, pat.solvedCount + 1);
          return {
            ...pat,
            solvedCount: nextSolved,
            status: nextSolved >= pat.totalProblems ? 'done' : pat.status,
          };
        }),
      );
    }
  };

  const handleHintUsed = () => {
    setTotalHintsUsed((prev) => prev + 1);
    setPatterns((prev) =>
      prev.map((pat) =>
        pat.id === activeProblem.patternId
          ? { ...pat, hintsUsed: Math.min(pat.totalHints, pat.hintsUsed + 1) }
          : pat,
      ),
    );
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
          <PracticeView problems={problems} onOpenProblem={handleOpenProblem} />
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
            problem={activeProblem}
            streakDays={streakDays}
            level={level}
            xp={xp}
            onBackToMap={() => setView('map')}
            onBackToPattern={(pid) => {
              setSelectedPatternId(pid);
              setView('patterns');
            }}
            onProblemSolved={handleProblemSolved}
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
