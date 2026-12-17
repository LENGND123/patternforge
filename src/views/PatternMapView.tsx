import { useEffect, useRef, useState } from 'react';
import { INITIAL_WEEKLY_BARS, PATTERN_EDGES } from '../data/patternForgeData';
import type {
  ChatMessage,
  ExplanationLang,
  PatternAccuracyStats,
  PatternNode,
  Problem,
  SpacedReviewEntry,
} from '../types';
import { getUiCopy } from '../utils/hinglish';
import { getAccuracyPercentage } from '../utils/patternRecognition';

interface PatternMapViewProps {
  patterns: PatternNode[];
  problems: Problem[];
  selectedPatternId: string;
  streakDays: number;
  totalSolved: number;
  totalProblemsCount: number;
  totalHintsUsed: number;
  fullSolutionUnlocked: boolean;
  chatMessages: ChatMessage[];
  tutorMode: 'gemini' | 'rule-based';
  tutorBusy?: boolean;
  userDisplayName?: string;
  explanationLang: ExplanationLang;
  accuracyStats: PatternAccuracyStats;
  dueReviews: SpacedReviewEntry[];
  onStartPatternDrill: () => void;
  onSendChat: (text: string) => void;
  onSelectPattern: (patternId: string) => void;
  onResumePattern: (patternId: string) => void;
  onOpenProblem: (problemId: string) => void;
}

const MOST_ASKED_NEXT: { title: string; difficulty: 'E' | 'M' | 'H'; problemId: string }[] = [
  { title: 'Longest Substring Without Repeating', difficulty: 'M', problemId: 'longest-substring-without-repeating' },
  { title: 'Max Sum Subarray of Size K', difficulty: 'E', problemId: 'maximum-average-subarray-i' },
  { title: 'Minimum Window Substring', difficulty: 'H', problemId: 'minimum-window-substring' },
];

const QUICK_PROMPTS = ['Why while loop?', 'Time complexity?', 'Set vs Map?'];

const EDGE_PATHS: { key: string; from: string; to: string; d: string }[] = [
  { key: 'ar-hs', from: 'arrays', to: 'hashing', d: 'M266 80 L150 140' },
  { key: 'ar-tp', from: 'arrays', to: 'two-pointers', d: 'M266 80 L382 140' },
  { key: 'hs-sw', from: 'hashing', to: 'sliding-window', d: 'M150 200 L150 260' },
  { key: 'tp-bs', from: 'two-pointers', to: 'binary-search', d: 'M382 200 L382 260' },
  { key: 'sw-ll', from: 'sliding-window', to: 'linked-list', d: 'M150 320 L150 380' },
  { key: 'sw-st', from: 'sliding-window', to: 'stack', d: 'M150 320 L266 380' },
  { key: 'bs-st', from: 'binary-search', to: 'stack', d: 'M382 320 L266 380' },
  { key: 'bs-tr', from: 'binary-search', to: 'trees', d: 'M382 320 L382 380' },
  { key: 'st-gr', from: 'stack', to: 'graphs', d: 'M266 440 L208 500' },
  { key: 'tr-dp', from: 'trees', to: 'dp', d: 'M382 440 L324 500' },
];

export function PatternMapView({
  patterns,
  problems,
  selectedPatternId,
  streakDays,
  totalSolved,
  totalProblemsCount,
  totalHintsUsed,
  fullSolutionUnlocked,
  chatMessages,
  tutorMode,
  tutorBusy = false,
  userDisplayName,
  explanationLang,
  accuracyStats,
  dueReviews,
  onStartPatternDrill,
  onSendChat,
  onSelectPattern,
  onResumePattern,
  onOpenProblem,
}: PatternMapViewProps) {
  const [chatInput, setChatInput] = useState('');
  const [showPseudocode, setShowPseudocode] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [lockedNode, setLockedNode] = useState<PatternNode | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const copy = getUiCopy(explanationLang);
  const accuracyPct = getAccuracyPercentage(accuracyStats);
  const nextDueProblem = dueReviews[0]
    ? problems.find((p) => p.id === dueReviews[0].problemId) ?? null
    : null;

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chatMessages.length]);

  const activePattern =
    patterns.find((p) => p.id === selectedPatternId) ??
    patterns.find((p) => p.status === 'in_progress') ??
    patterns[0];

  const remainingInActive = Math.max(0, activePattern.totalProblems - activePattern.solvedCount);
  const streakGoal = 10;
  const circumference = 2 * Math.PI * 44;
  const streakDash = Math.min(circumference, (streakDays / streakGoal) * circumference);

  const solvedDeltaToday = Math.max(0, totalSolved - 13);
  const weeklyBars = INITIAL_WEEKLY_BARS.map((bar, idx) =>
    idx === 5
      ? {
          ...bar,
          solved: bar.solved + solvedDeltaToday,
          height: Math.min(84, bar.height + solvedDeltaToday * 10),
        }
      : bar,
  );

  const hoveredNode = hoveredNodeId
    ? patterns.find((p) => p.id === hoveredNodeId) ?? null
    : null;

  const handleNodeClick = (node: PatternNode) => {
    if (node.status === 'locked') {
      setLockedNode(node);
      return;
    }
    setLockedNode(null);
    onSelectPattern(node.id);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChat(trimmed);
    setChatInput('');
  };

  return (
    <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col gap-5 xl:flex-row">
      {/* Left Column */}
      <div className="flex w-full shrink-0 flex-col gap-5 xl:w-[400px]">
        {/* Hero Card */}
        <section className="flex flex-col gap-[18px] rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] p-7">
          <div className="font-mono text-[12px] font-medium leading-4 tracking-[0.12em] text-[#00F0FF]">
            {userDisplayName
              ? `WELCOME BACK, ${userDisplayName.toUpperCase()}`
              : `${patterns.length} PATTERNS · ${totalProblemsCount} PROBLEMS`}
          </div>
          <h1 className="pf-gradient-text text-[40px] font-bold leading-[44px] tracking-[-0.03em]">
            {copy.heroHeadline}
          </h1>
          <p className="text-[15px] leading-[22px] text-[#9A9AB5]">
            Next up: {activePattern.name}.{' '}
            {remainingInActive > 0
              ? `${remainingInActive} problems left in ${activePattern.name}.`
              : `${activePattern.name} mastered — next tier unlocked!`}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onResumePattern(activePattern.id)}
              className="pf-btn-cyan cursor-pointer rounded-[12px] px-[22px] py-[13px] font-sans text-[15px] font-bold leading-[18px]"
            >
              Resume {activePattern.name}
            </button>
            <button
              type="button"
              onClick={onStartPatternDrill}
              className="cursor-pointer rounded-[12px] border border-[#FF3DCB66] bg-[#FF3DCB14] px-4 py-[13px] font-mono text-[12px] font-semibold leading-[18px] text-[#FF3DCB] transition-colors hover:bg-[#FF3DCB24]"
            >
              Pattern Drill{accuracyStats.attempts > 0 ? ` · ${accuracyPct}%` : ''}
            </button>
          </div>
        </section>

        {/* Streak Card */}
        <section className="flex flex-1 flex-col gap-5 rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] px-7 py-6">
          <div className="flex items-center gap-6">
            <div className="relative h-[104px] w-[104px] shrink-0">
              <svg width="104" height="104" viewBox="0 0 104 104" className="block">
                <circle
                  cx="52"
                  cy="52"
                  r="44"
                  fill="none"
                  stroke="rgb(255 255 255 / 9%)"
                  strokeWidth="8"
                />
                <circle
                  cx="52"
                  cy="52"
                  r="44"
                  transform="rotate(-90 52 52)"
                  fill="none"
                  stroke="#00F0FF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${streakDash.toFixed(1)} ${circumference.toFixed(1)}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[30px] font-bold leading-8 text-[#F2F2FA]">
                  {streakDays}
                </span>
                <span className="font-mono text-[11px] leading-[14px] text-[#9A9AB5]">
                  / {streakGoal} days
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[18px] font-semibold leading-[22px] text-[#F2F2FA]">
                Streak goal
              </h2>
              <p className="text-[14px] leading-5 text-[#9A9AB5]">
                {Math.max(0, streakGoal - streakDays)} more days to hit your {streakGoal} day goal.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] leading-4 tracking-[0.1em] text-[#9A9AB5]">
                THIS WEEK
              </span>
              {hoveredBarIdx !== null && (
                <span className="font-mono text-[11px] leading-[14px] text-[#00F0FF]">
                  {weeklyBars[hoveredBarIdx].solved} solved
                </span>
              )}
            </div>
            <div className="flex h-24 shrink-0 items-end justify-between">
              {weeklyBars.map((bar, idx) => (
                <div
                  key={`${bar.day}-${idx}`}
                  onMouseEnter={() => setHoveredBarIdx(idx)}
                  onMouseLeave={() => setHoveredBarIdx(null)}
                  className="flex cursor-default flex-col items-center gap-1.5"
                >
                  <div
                    style={{ height: `${bar.height}px` }}
                    className={`w-[30px] shrink-0 rounded-[6px] transition-all duration-150 hover:scale-y-105 ${
                      bar.active
                        ? 'bg-[#FF3DCB]'
                        : bar.future
                          ? 'bg-[#FFFFFF17]'
                          : 'bg-[#00F0FF]'
                    }`}
                  />
                  <span
                    className={`font-mono text-[11px] leading-[14px] ${
                      bar.active ? 'text-[#F2F2FA]' : 'text-[#9A9AB5]'
                    }`}
                  >
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto flex gap-3">
            <div className="flex flex-1 flex-col gap-1 rounded-[14px] border border-[#FFFFFF17] p-[14px]">
              <span className="font-mono text-[24px] font-bold leading-[30px] text-[#F2F2FA]">
                {totalSolved}
                <span className="text-[13px] font-normal text-[#9A9AB5]">
                  /{totalProblemsCount}
                </span>
              </span>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
                SOLVED
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1 rounded-[14px] border border-[#FFFFFF17] p-[14px]">
              <span className="font-mono text-[24px] font-bold leading-[30px] text-[#F2F2FA]">
                {totalHintsUsed}
              </span>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
                HINTS
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-1 rounded-[14px] border border-[#FFFFFF17] p-[14px]">
              <span className="font-mono text-[24px] font-bold leading-[30px] text-[#F2F2FA]">
                {accuracyStats.attempts > 0 ? `${accuracyPct}%` : '—'}
              </span>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-[#9A9AB5]">
                RECOG. ACC
              </span>
            </div>
          </div>

          {nextDueProblem && (
            <button
              type="button"
              onClick={() => onOpenProblem(nextDueProblem.id)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-[#FFB02055] bg-[#FFB02010] px-4 py-3 text-left transition-colors hover:border-[#FFB020]"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-[#FFB020]">
                  SPACED REVIEW · {dueReviews.length} DUE NOW
                </span>
                <span className="truncate text-[13px] font-semibold text-[#F2F2FA]">
                  {nextDueProblem.title}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-[#FFB020]">
                Review →
              </span>
            </button>
          )}
        </section>
      </div>

      {/* Center Column: Pattern Map */}
      <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold leading-[22px] text-[#F2F2FA]">
            Pattern map
          </h2>
          <div className="flex items-center gap-[14px] font-mono text-[11px] leading-[14px]">
            <span className="text-[#00F0FF]">● done</span>
            <span className="text-[#FF3DCB]">● in progress</span>
            <span className="text-[#9A9AB5]">● locked</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center">
          <svg
            width="532"
            height="600"
            viewBox="0 0 532 590"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto max-h-[650px] w-full max-w-[532px]"
          >
            {/* Edges */}
            <g>
              {EDGE_PATHS.map((edge, idx) => {
                const edgeMeta = PATTERN_EDGES[idx];
                const targetNode = patterns.find((p) => p.id === (edgeMeta?.to ?? edge.to));
                const state = targetNode?.status ?? 'locked';
                if (state === 'done') {
                  return (
                    <path
                      key={edge.key}
                      d={edge.d}
                      fill="none"
                      stroke="#00F0FFB3"
                      strokeWidth="2"
                    />
                  );
                }
                if (state === 'in_progress') {
                  return (
                    <path
                      key={edge.key}
                      d={edge.d}
                      fill="none"
                      stroke="#FF3DCB"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                    />
                  );
                }
                return (
                  <path
                    key={edge.key}
                    d={edge.d}
                    fill="none"
                    stroke="#9A9AB566"
                    strokeWidth="2"
                    strokeDasharray="4 6"
                  />
                );
              })}
            </g>

            {/* Nodes */}
            {patterns.map((node) => {
              const isDone = node.status === 'done';
              const isInProgress = node.status === 'in_progress';
              const isLocked = node.status === 'locked';
              const isHovered = hoveredNodeId === node.id;
              const labelX = node.labelSide === 'left' ? node.cx - 42 : node.cx + 42;
              const anchor = node.labelSide === 'left' ? 'end' : 'start';

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  className={isLocked ? 'cursor-pointer opacity-85' : 'cursor-pointer'}
                >
                  {(isDone || (isHovered && !isLocked)) && (
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={isHovered ? 44 : 40}
                      fill={isInProgress ? '#FF3DCB24' : '#00F0FF1A'}
                    />
                  )}
                  {isInProgress && !isHovered && (
                    <circle cx={node.cx} cy={node.cy} r="40" fill="#FF3DCB1A" />
                  )}
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="30"
                    fill={isDone ? '#0B1A22' : isInProgress ? '#1B0B1A' : '#0E0E17'}
                    stroke={isDone ? '#00F0FF' : isInProgress ? '#FF3DCB' : '#9A9AB573'}
                    strokeWidth={isHovered ? '2.5' : '2'}
                    strokeDasharray={isInProgress ? '5 4' : undefined}
                  />
                  <text
                    x={node.cx}
                    y={node.cy + 5}
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="14"
                    fontWeight="700"
                    fill={isDone ? '#00F0FF' : isInProgress ? '#FF3DCB' : '#9A9AB5'}
                  >
                    {node.code}
                  </text>
                  <text
                    x={labelX}
                    y={node.cy + 5}
                    textAnchor={anchor}
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="14"
                    fill={node.id === 'arrays' || isLocked ? '#9A9AB5' : '#F2F2FA'}
                  >
                    {node.name}
                  </text>
                  {isInProgress && (
                    <text
                      x={labelX}
                      y={node.cy + 23}
                      textAnchor={anchor}
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="11"
                      fill="#FF3DCB"
                    >
                      {`${node.solvedCount}/${node.totalProblems} solved`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {(hoveredNode || lockedNode) && (
            <div className="mt-1 flex flex-wrap items-center gap-2 rounded-full border border-[#FFFFFF17] bg-[#FFFFFF0A] px-3.5 py-1.5 font-mono text-[11px] text-[#9A9AB5]">
              <span>
                {lockedNode && (!hoveredNode || hoveredNode.id === lockedNode.id)
                  ? `${lockedNode.name} is prerequisite-locked on map`
                  : hoveredNode
                    ? hoveredNode.status === 'locked'
                      ? `${hoveredNode.name} · Locked on map — click to unlock shortcut`
                      : `${hoveredNode.name} · ${hoveredNode.solvedCount}/${hoveredNode.totalProblems} solved · Click to open`
                    : ''}
              </span>
              {lockedNode && (!hoveredNode || hoveredNode.id === lockedNode.id) && (
                <button
                  type="button"
                  onClick={() => onSelectPattern(lockedNode.id)}
                  className="cursor-pointer rounded-full border border-[#00F0FF66] bg-[#00F0FF14] px-2.5 py-0.5 font-semibold text-[#00F0FF] hover:bg-[#00F0FF24]"
                >
                  Open {lockedNode.name} ({lockedNode.totalProblems}) →
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Right Column: AI Tutor */}
      <aside className="flex w-full shrink-0 flex-col gap-5 xl:w-[340px]">
        <div className="flex flex-1 flex-col gap-[14px] rounded-[20px] border border-[#FFFFFF17] bg-[#FFFFFF0A] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold leading-[22px] text-[#F2F2FA]">
              AI tutor
            </h2>
            <span
              title={
                tutorMode === 'gemini'
                  ? 'Live Gemini 4 AI Tutor'
                  : 'Pattern-aware rule-based coach (add GEMINI_API_KEY on Vercel for Gemini 4)'
              }
              className={`rounded-full border px-[10px] py-1 font-mono text-[11px] leading-[14px] ${
                tutorMode === 'gemini'
                  ? 'border-[#38E58D66] bg-[#38E58D14] text-[#38E58D]'
                  : 'border-[#00F0FF66] text-[#00F0FF]'
              }`}
            >
              {tutorBusy ? 'THINKING...' : tutorMode === 'gemini' ? 'GEMINI 4' : 'RULE-BASED'}
            </span>
          </div>

          <div
            ref={chatScrollRef}
            className="flex max-h-[190px] flex-col gap-3 overflow-y-auto pr-1"
          >
            {chatMessages.map((msg) =>
              msg.sender === 'user' ? (
                <div
                  key={msg.id}
                  className="max-w-[240px] self-end rounded-[14px] rounded-br-[4px] bg-[#00F0FF1F] px-[14px] py-3 text-[14px] leading-5 text-[#F2F2FA]"
                >
                  {msg.text}
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="max-w-[270px] self-start rounded-[14px] rounded-bl-[4px] bg-[#FFFFFF0F] px-[14px] py-3 text-[14px] leading-5 text-[#F2F2FA]"
                >
                  {msg.text}
                </div>
              ),
            )}
          </div>

          <div className="mt-1 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowPseudocode((prev) => !prev)}
              className="flex cursor-pointer items-center justify-between rounded-[12px] border border-[#00F0FF66] px-[14px] py-[10px] text-left transition-colors hover:bg-[#00F0FF0F]"
            >
              <span className="text-[14px] font-medium leading-[18px] text-[#00F0FF]">
                Show pseudocode
              </span>
              <span className="font-mono text-[11px] font-medium leading-[14px] text-[#00F0FF]">
                {showPseudocode ? 'HIDE' : 'OPEN'}
              </span>
            </button>

            {showPseudocode && (
              <pre className="max-h-[140px] overflow-auto whitespace-pre-wrap break-words rounded-[12px] border border-[#FFFFFF17] bg-[#0A0A12] p-3 font-mono text-[11px] leading-4 text-[#F2F2FA]">
                {activePattern.templateCode}
              </pre>
            )}

            <button
              type="button"
              onClick={() => {
                if (fullSolutionUnlocked) {
                  onOpenProblem('longest-substring-without-repeating');
                }
              }}
              className={`flex items-center justify-between rounded-[12px] border px-[14px] py-[10px] text-left ${
                fullSolutionUnlocked
                  ? 'cursor-pointer border-[#3DDC9766] bg-[#3DDC970F]'
                  : 'cursor-default border-[#FFFFFF17]'
              }`}
            >
              <span
                className={`text-[14px] font-medium leading-[18px] ${
                  fullSolutionUnlocked ? 'text-[#3DDC97]' : 'text-[#9A9AB5]'
                }`}
              >
                Full solution
              </span>
              <span
                className={`font-mono text-[11px] font-medium leading-[14px] ${
                  fullSolutionUnlocked ? 'text-[#3DDC97]' : 'text-[#9A9AB5]'
                }`}
              >
                {fullSolutionUnlocked ? 'READY' : 'LOCKED'}
              </span>
            </button>
          </div>

          <div className="mt-1.5 h-px shrink-0 bg-[#FFFFFF17]" />

          <div className="font-mono text-[12px] leading-4 tracking-[0.1em] text-[#9A9AB5]">
            MOST ASKED NEXT
          </div>

          <div className="flex flex-col gap-0.5">
            {MOST_ASKED_NEXT.map((item) => {
              const colorClass =
                item.difficulty === 'E'
                  ? 'text-[#3DDC97]'
                  : item.difficulty === 'M'
                    ? 'text-[#FFB020]'
                    : 'text-[#FF6B7A]';
              return (
                <button
                  key={item.problemId}
                  type="button"
                  onClick={() => onOpenProblem(item.problemId)}
                  className="flex cursor-pointer items-center justify-between rounded-[8px] py-[10px] text-left transition-colors hover:bg-[#FFFFFF08]"
                >
                  <span className="truncate pr-2 text-[14px] leading-[18px] text-[#F2F2FA]">
                    {item.title}
                  </span>
                  <span
                    className={`w-5 shrink-0 text-right font-mono text-[11px] font-bold leading-[14px] ${colorClass}`}
                  >
                    {item.difficulty}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => onSendChat(qp)}
                  className="cursor-pointer rounded-full border border-[#FFFFFF17] px-2.5 py-1 font-mono text-[10px] text-[#9A9AB5] transition-colors hover:border-[#00F0FF66] hover:text-[#00F0FF]"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="flex items-center justify-between gap-2 rounded-[12px] border border-[#FFFFFF17] bg-[#FFFFFF08] px-[14px] py-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about this pattern"
                className="w-full bg-transparent text-[14px] leading-[18px] text-[#F2F2FA] placeholder:text-[#9A9AB5] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[#00F0FF] text-[#07070D] transition-transform hover:scale-105"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
                    stroke="#07070D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
}
