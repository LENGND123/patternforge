import type { ExplanationLang, PatternNode, Problem } from '../types.ts';

const HINGLISH_PATTERN_PREFIX: Record<string, string> = {
  arrays: 'Array traversal / prefix accumulation se:',
  hashing: 'HashMap / HashSet O(1) lookup se:',
  'two-pointers': 'Two Pointers (left & right converge) se:',
  'sliding-window': 'Sliding Window (expand right, while-shrink left) se:',
  'binary-search': 'Sorted range / monotonic answer par Binary Search se:',
  'linked-list': 'Linked List pointer manipulation (slow/fast/prev) se:',
  stack: 'Stack LIFO / monotonic order rakh kar:',
  trees: 'Tree recursion (DFS/BFS state pass) se:',
  graphs: 'Graph BFS/DFS/Topological traversal se:',
  dp: 'Subproblem state reuse (DP memo/tabulation) se:',
};

/** Converts concise English DSA insights into natural Indian-dev Hinglish phrasing. */
export function toHinglishInsight(englishText: string, patternId: string): string {
  const prefix = HINGLISH_PATTERN_PREFIX[patternId] ?? 'Pattern insight:';
  const adapted = englishText
    .replace(/\blets us\b/gi, 'se hum')
    .replace(/\bin one O\(n\) pass\b/gi, 'ek hi O(n) pass mein')
    .replace(/\bin a single pass\b/gi, 'ek hi single pass mein')
    .replace(/\bturns an O\(n²\) pair search into\b/gi, 'O(n²) loop ko seedha convert karta hai')
    .replace(/\bturns an O\(n\^2\) pair search into\b/gi, 'O(n²) search ko convert karta hai')
    .replace(/\bby tracking\b/gi, 'track karte hue')
    .replace(/\binstead of\b/gi, 'ke bajaye')
    .replace(/\bwhenever\b/gi, 'jab bhi')
    .replace(/\bwhile\b/gi, 'jab tak')
    .replace(/\bshrinking\b/gi, 'left shrink karke')
    .replace(/\bwithout merging\b/gi, 'bina merge kiye')
    .replace(/\bin O\(1\) space\b/gi, 'sirf O(1) extra space mein')
    .replace(/\bin O\(1\) per\b/gi, 'O(1) time mein har')
    .replace(/\bcompares\b/gi, 'compare karta hai')
    .replace(/\bensures\b/gi, 'ensure karta hai')
    .replace(/\bverifies\b/gi, 'check karta hai')
    .replace(/\bcomputes\b/gi, 'nikalta hai');

  return `${prefix} ${adapted}`;
}

export function getWhyPatternText(problem: Problem, lang: ExplanationLang): string {
  if (lang === 'en') return problem.whyPattern;
  return problem.whyPatternHi?.trim() || toHinglishInsight(problem.whyPattern, problem.patternId);
}

export function getHintText(hint: string, lang: ExplanationLang): string {
  if (lang === 'en') return hint;
  return hint
    .replace(/^Hint (\d+):/i, 'Hint $1 (Samjho):')
    .replace(/\bTrack\b/g, 'Track karo')
    .replace(/\bUse a\b/gi, 'Use karo ek')
    .replace(/\bStore\b/g, 'Store karo')
    .replace(/\bReturn\b/g, 'Return karo')
    .replace(/\bCheck\b/g, 'Check karo')
    .replace(/\bKeep\b/g, 'Rakho');
}

export function getPatternLocalization(pattern: PatternNode, lang: ExplanationLang) {
  if (lang === 'en') {
    return {
      subtitle: pattern.subtitleEn ?? pattern.subtitle,
      focusTip: pattern.focusTipEn ?? pattern.focusTip,
      guideSummary: pattern.guideSummaryEn ?? pattern.guideSummary,
      guideSteps: pattern.guideStepsEn ?? pattern.guideSteps,
    };
  }
  return {
    subtitle: pattern.subtitle,
    focusTip: pattern.focusTip,
    guideSummary: pattern.guideSummary,
    guideSteps: pattern.guideSteps,
  };
}

export function getUiCopy(lang: ExplanationLang) {
  if (lang === 'hinglish') {
    return {
      heroHeadline: 'Pattern pehchano, phir solve karo.',
      practiceSubtitle: 'Pattern ya company track ke hisaab se chuno, ya direct drill shuru karo.',
      patternGuideTitle: 'Pehle pattern samjho',
      patternQuestionsTitle: 'Questions solve karo',
      focusBannerLabel: 'AAJ KA FOCUS',
      whyPatternLabel: 'YEH PATTERN KYUN?',
      recognitionQuestion: 'Code likhne se pehle pehchano — is problem mein kaunsa pattern lagega?',
      reviewTitle: 'Spaced Repetition · Weak Spots',
      reviewEmpty: 'Abhi koi problem due nahi hai. Struggled ya failed attempts yahan automatically queue honge!',
      tracksTitle: 'Company & Placement Tracks',
      leaderboardSubtitle: 'Har hafte XP reset hota hai. Solve karo, streak bachao, upar jao.',
      quizGateToggle: 'Quiz pehle',
    };
  }
  return {
    heroHeadline: 'Spot the pattern, then solve it.',
    practiceSubtitle: 'Filter by pattern or placement track, or launch a Pattern Recognition Drill.',
    patternGuideTitle: 'Understand the pattern first',
    patternQuestionsTitle: 'Solve problems',
    focusBannerLabel: "TODAY'S FOCUS",
    whyPatternLabel: 'WHY THIS PATTERN',
    recognitionQuestion: 'Before opening the editor — which algorithmic pattern fits this problem best?',
    reviewTitle: 'Spaced Repetition · Review Queue',
    reviewEmpty: 'No reviews due right now. Struggled runs, revealed solutions, and missed quizzes appear here.',
    tracksTitle: 'Company & Placement Tracks',
    leaderboardSubtitle: 'Solve problems weekly to earn XP, protect your streak, and climb the ranks.',
    quizGateToggle: 'Quiz gate',
  };
}
