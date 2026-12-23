export type NavTab = 'map' | 'patterns' | 'practice' | 'leaderboard';
export type ViewMode = NavTab | 'editor';

export type Difficulty = 'E' | 'M' | 'H';
export type PatternStatus = 'done' | 'in_progress' | 'locked';
export type ProblemStatus = 'solved' | 'resume' | 'unsolved';
export type CaseStatus = 'idle' | 'pass' | 'fail';
export type SupportedLanguage = 'javascript' | 'python' | 'cpp' | 'java';
export type ExplanationLang = 'en' | 'hinglish';

export type ParamType =
  | 'int'
  | 'float'
  | 'bool'
  | 'string'
  | 'int[]'
  | 'string[]'
  | 'int[][]'
  | 'string[][]';

export type ReturnType =
  | 'int'
  | 'float'
  | 'bool'
  | 'string'
  | 'int[]'
  | 'int[][]'
  | 'string[][]';

export interface TestCase {
  id: number;
  label: string;
  args: unknown[];
  inputDisplay: string;
  expected: unknown;
  expectedDisplay: string;
  hidden?: boolean;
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
  whyPattern: string;
  whyPatternHi?: string;
  examples: { title: string; text: string }[];
  hints: string[];
  pseudocode: string;
  fnName: string;
  paramNames?: string[];
  paramTypes?: ParamType[];
  returnType?: ReturnType;
  starterCode: string;
  solutionCode: string;
  starterByLang?: Partial<Record<SupportedLanguage, string>>;
  testCases: TestCase[];
  hiddenCaseCount?: number;
  xpReward: number;
  compareMode?: 'exact' | 'unordered-nested' | 'unordered-groups';
}

export interface VisualStep {
  left: number;
  right: number;
  stateLabel: string;
  caption: string;
}

export interface PatternVisual {
  title: string;
  items: string[];
  steps: VisualStep[];
}

export interface PatternNode {
  id: string;
  code: string;
  name: string;
  numberLabel: string;
  subtitle: string;
  status: PatternStatus;
  prerequisites: string[];
  totalProblems: number;
  solvedCount: number;
  hintsUsed: number;
  totalHints: number;
  timeTodayMin: number;
  focusTip: string;
  focusTipEn?: string;
  guideSummary: string;
  guideSummaryEn?: string;
  guideSteps: string[];
  guideStepsEn?: string[];
  subtitleEn?: string;
  templateCode: string;
  visual?: PatternVisual;
  // SVG layout coordinates (532x590 viewBox)
  cx: number;
  cy: number;
  labelSide: 'left' | 'right';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  source?: 'gemini' | 'rule-based';
  codeBlock?: string;
}

export interface LeaderboardEntry {
  id?: string;
  rank: number;
  name: string;
  username?: string;
  solved: number;
  streakDays: number;
  xp: number;
  isYou?: boolean;
  isFriend?: boolean;
  avatarGradient?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  avatarGradient: string;
  xp: number;
  weeklyXp: number;
  solvedCount: number;
  streakDays: number;
  hintsUsed: number;
}

export interface PatternAccuracyStats {
  attempts: number;
  correct: number;
  streak: number;
  bestStreak: number;
  byPattern: Record<string, { attempts: number; correct: number }>;
}

export interface SpacedReviewEntry {
  problemId: string;
  intervalDays: number;
  easeFactor: number;
  lapses: number;
  struggleScore: number;
  nextReviewAt: number;
  lastReviewedAt: number;
  reason: string;
}

export type ReviewQuality = 'again' | 'hard' | 'good' | 'easy';

export interface PlacementTrack {
  id: string;
  badge: string;
  title: string;
  titleHi: string;
  subtitle: string;
  subtitleHi: string;
  companies: string[];
  accent: string;
  problemIds: string[];
}
