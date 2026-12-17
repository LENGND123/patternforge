import type { PatternAccuracyStats, PatternNode, Problem } from '../types.ts';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Commonly confused pattern neighbors so quiz choices test genuine pattern discrimination. */
const CONFUSABLE_PATTERNS: Record<string, string[]> = {
  arrays: ['hashing', 'two-pointers', 'sliding-window', 'dp'],
  hashing: ['arrays', 'sliding-window', 'two-pointers', 'stack'],
  'two-pointers': ['sliding-window', 'binary-search', 'arrays', 'hashing'],
  'sliding-window': ['two-pointers', 'hashing', 'arrays', 'dp'],
  'binary-search': ['two-pointers', 'arrays', 'dp', 'trees'],
  'linked-list': ['two-pointers', 'stack', 'trees', 'hashing'],
  stack: ['sliding-window', 'linked-list', 'trees', 'dp'],
  trees: ['graphs', 'stack', 'dp', 'binary-search'],
  graphs: ['trees', 'dp', 'stack', 'binary-search'],
  dp: ['graphs', 'arrays', 'sliding-window', 'binary-search'],
};

export function getPatternQuizOptions(
  problem: Problem,
  patterns: PatternNode[],
): PatternNode[] {
  const correct = patterns.find((p) => p.id === problem.patternId);
  if (!correct) return patterns.slice(0, 4);

  const neighborIds = CONFUSABLE_PATTERNS[problem.patternId] ?? [];
  const candidates = neighborIds
    .map((id) => patterns.find((p) => p.id === id))
    .filter((p): p is PatternNode => Boolean(p && p.id !== correct.id));

  for (const p of patterns) {
    if (p.id !== correct.id && !candidates.some((c) => c.id === p.id)) {
      candidates.push(p);
    }
  }

  const seed = hashString(problem.id);
  const picked = [correct, ...candidates.slice(0, 3)];

  // Deterministic Fisher-Yates shuffle seeded by problem.id
  for (let i = picked.length - 1; i > 0; i -= 1) {
    const j = (seed + i * 31) % (i + 1);
    const tmp = picked[i];
    picked[i] = picked[j];
    picked[j] = tmp;
  }

  return picked;
}

export function createEmptyAccuracyStats(): PatternAccuracyStats {
  return {
    attempts: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    byPattern: {},
  };
}

export function applyPatternGuess(
  prev: PatternAccuracyStats,
  patternId: string,
  isCorrect: boolean,
): PatternAccuracyStats {
  const curPat = prev.byPattern[patternId] ?? { attempts: 0, correct: 0 };
  const nextStreak = isCorrect ? prev.streak + 1 : 0;
  return {
    attempts: prev.attempts + 1,
    correct: prev.correct + (isCorrect ? 1 : 0),
    streak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    byPattern: {
      ...prev.byPattern,
      [patternId]: {
        attempts: curPat.attempts + 1,
        correct: curPat.correct + (isCorrect ? 1 : 0),
      },
    },
  };
}

export function getAccuracyPercentage(stats: PatternAccuracyStats): number {
  if (stats.attempts === 0) return 0;
  return Math.round((stats.correct / stats.attempts) * 100);
}
