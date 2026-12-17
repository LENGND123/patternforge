import type { PatternNode, Problem, ReviewQuality, SpacedReviewEntry } from '../types.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialReviews(
  problems: Problem[],
  nowMs: number = Date.now(),
): Record<string, SpacedReviewEntry> {
  const seeds: Array<{ id: string; hoursAgoDue: number; struggleScore: number; reason: string }> = [
    {
      id: 'longest-substring-without-repeating',
      hoursAgoDue: 6,
      struggleScore: 2,
      reason: 'Window shrink bug check (while vs if)',
    },
    {
      id: 'minimum-window-substring',
      hoursAgoDue: 18,
      struggleScore: 3,
      reason: 'Hard sliding window invariant review',
    },
    {
      id: 'coin-change',
      hoursAgoDue: 24,
      struggleScore: 2,
      reason: 'Bottom-up unbounded knapsack transition',
    },
  ];

  const out: Record<string, SpacedReviewEntry> = {};
  for (const seed of seeds) {
    if (problems.some((p) => p.id === seed.id)) {
      out[seed.id] = {
        problemId: seed.id,
        intervalDays: 1,
        easeFactor: 2.3,
        lapses: 1,
        struggleScore: seed.struggleScore,
        nextReviewAt: nowMs - seed.hoursAgoDue * 60 * 60 * 1000,
        lastReviewedAt: nowMs - DAY_MS,
        reason: seed.reason,
      };
    }
  }
  return out;
}

export function recordStruggleEvent(
  reviews: Record<string, SpacedReviewEntry>,
  problemId: string,
  signal: 'wrong_pattern' | 'failed_run' | 'used_solution',
  nowMs: number = Date.now(),
): Record<string, SpacedReviewEntry> {
  const prev = reviews[problemId];
  const reasonMap = {
    wrong_pattern: 'Missed pattern recognition check',
    failed_run: 'Multiple failed test runs',
    used_solution: 'Full solution unlocked for review',
  };
  const weight = signal === 'used_solution' ? 2 : 1;

  const entry: SpacedReviewEntry = {
    problemId,
    intervalDays: 0.25,
    easeFactor: Math.max(1.3, (prev?.easeFactor ?? 2.5) - 0.15 * weight),
    lapses: (prev?.lapses ?? 0) + 1,
    struggleScore: (prev?.struggleScore ?? 0) + weight,
    nextReviewAt: nowMs, // surface immediately in review queue
    lastReviewedAt: nowMs,
    reason: reasonMap[signal],
  };

  return {
    ...reviews,
    [problemId]: entry,
  };
}

export function recordReviewOutcome(
  reviews: Record<string, SpacedReviewEntry>,
  problemId: string,
  quality: ReviewQuality,
  nowMs: number = Date.now(),
): Record<string, SpacedReviewEntry> {
  const prev = reviews[problemId];
  const prevInterval = Math.max(1, prev?.intervalDays ?? 1);
  const prevEase = prev?.easeFactor ?? 2.5;

  let nextIntervalDays = 1;
  let nextEase = prevEase;
  let nextLapses = prev?.lapses ?? 0;
  let nextStruggle = prev?.struggleScore ?? 0;
  let nextReviewAt = nowMs + DAY_MS;

  if (quality === 'again') {
    nextIntervalDays = 0.25;
    nextEase = Math.max(1.3, prevEase - 0.2);
    nextLapses += 1;
    nextStruggle += 1;
    nextReviewAt = nowMs + 10 * 60 * 1000; // resurface in 10 min
  } else if (quality === 'hard') {
    nextIntervalDays = Math.max(1, Math.round(prevInterval * 1.2));
    nextEase = Math.max(1.3, prevEase - 0.1);
    nextReviewAt = nowMs + nextIntervalDays * DAY_MS;
  } else if (quality === 'good') {
    nextIntervalDays = prevInterval <= 1 ? 4 : Math.round(prevInterval * prevEase);
    nextStruggle = Math.max(0, nextStruggle - 1);
    nextReviewAt = nowMs + nextIntervalDays * DAY_MS;
  } else {
    nextIntervalDays = prevInterval <= 1 ? 8 : Math.round(prevInterval * prevEase * 1.3);
    nextEase = Math.min(2.8, prevEase + 0.12);
    nextStruggle = 0;
    nextReviewAt = nowMs + nextIntervalDays * DAY_MS;
  }

  return {
    ...reviews,
    [problemId]: {
      problemId,
      intervalDays: nextIntervalDays,
      easeFactor: Number(nextEase.toFixed(2)),
      lapses: nextLapses,
      struggleScore: nextStruggle,
      nextReviewAt,
      lastReviewedAt: nowMs,
      reason: quality === 'again' ? 'Marked Again — re-queue soon' : `Scheduled in ${nextIntervalDays}d`,
    },
  };
}

export function getDueReviews(
  reviews: Record<string, SpacedReviewEntry>,
  nowMs: number = Date.now(),
): SpacedReviewEntry[] {
  return Object.values(reviews)
    .filter((item) => item.nextReviewAt <= nowMs)
    .sort((a, b) => {
      if (b.struggleScore !== a.struggleScore) return b.struggleScore - a.struggleScore;
      return a.nextReviewAt - b.nextReviewAt;
    });
}

export function formatDueCountdown(nextReviewAt: number, nowMs: number = Date.now()): string {
  const diff = nextReviewAt - nowMs;
  if (diff <= 0) return 'Due now';
  const hours = Math.round(diff / (60 * 60 * 1000));
  if (hours < 24) return `In ${Math.max(1, hours)}h`;
  const days = Math.round(hours / 24);
  return `In ${days}d`;
}

export function getPatternStruggleSummary(
  reviews: Record<string, SpacedReviewEntry>,
  problems: Problem[],
  patterns: PatternNode[],
  nowMs: number = Date.now(),
): Array<{ pattern: PatternNode; dueCount: number; totalStruggle: number }> {
  const map = new Map<string, { dueCount: number; totalStruggle: number }>();
  for (const entry of Object.values(reviews)) {
    const prob = problems.find((p) => p.id === entry.problemId);
    if (!prob) continue;
    const prev = map.get(prob.patternId) ?? { dueCount: 0, totalStruggle: 0 };
    map.set(prob.patternId, {
      dueCount: prev.dueCount + (entry.nextReviewAt <= nowMs ? 1 : 0),
      totalStruggle: prev.totalStruggle + entry.struggleScore,
    });
  }

  return patterns
    .map((pattern) => {
      const s = map.get(pattern.id) ?? { dueCount: 0, totalStruggle: 0 };
      return { pattern, ...s };
    })
    .filter((item) => item.dueCount > 0 || item.totalStruggle > 0)
    .sort((a, b) => b.dueCount - a.dueCount || b.totalStruggle - a.totalStruggle);
}
