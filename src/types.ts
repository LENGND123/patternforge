export type NavTab = 'map' | 'patterns' | 'practice' | 'leaderboard';
export type ViewMode = NavTab | 'editor';

export type Difficulty = 'E' | 'M' | 'H';
export type PatternStatus = 'done' | 'in_progress' | 'locked';
export type ProblemStatus = 'solved' | 'resume' | 'unsolved';
export type CaseStatus = 'idle' | 'pass' | 'fail';

export interface TestCase {
  id: number;
  label: string;
  args: unknown[];
  inputDisplay: string;
  expected: unknown;
  expectedDisplay: string;
  initialStatus?: CaseStatus;
}

export interface Problem {
  id: string;
  title: string;
  patternId: string;
  patternName: string;
  difficulty: Difficulty;
  acceptance: number;
  status: ProblemStatus;
  tags: string[];
  description: string;
  examples: { title: string; text: string }[];
  hints: string[];
  pseudocode: string;
  fnName: string;
  starterCode: string;
  solutionCode: string;
  testCases: TestCase[];
  xpReward: number;
}

export interface PatternNode {
  id: string;
  code: string;
  name: string;
  numberLabel: string;
  subtitle: string;
  status: PatternStatus;
  totalProblems: number;
  solvedCount: number;
  hintsUsed: number;
  totalHints: number;
  timeTodayMin: number;
  focusTip: string;
  guideSummary: string;
  guideSteps: string[];
  templateCode: string;
  // SVG layout coordinates (532x660 viewBox)
  cx: number;
  cy: number;
  labelSide: 'left' | 'right';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  codeBlock?: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  solved: number;
  streakDays: number;
  xp: number;
  isYou?: boolean;
  isFriend?: boolean;
  avatarGradient?: string;
}
