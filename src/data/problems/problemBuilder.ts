import type { Difficulty, ParamType, Problem, ProblemStatus, ReturnType, TestCase } from '../../types.ts';

export interface CaseInput {
  args: unknown[];
  display: string;
  expected: unknown;
  expectedDisplay?: string;
  hidden?: boolean;
  initialStatus?: TestCase['initialStatus'];
}

export function makeCases(items: CaseInput[]): TestCase[] {
  return items.map((item, idx) => ({
    id: idx + 1,
    label: item.hidden ? `Hidden ${idx + 1}` : `Case ${idx + 1}`,
    args: item.args,
    inputDisplay: item.display,
    expected: item.expected,
    expectedDisplay: item.expectedDisplay ?? JSON.stringify(item.expected),
    hidden: item.hidden,
    initialStatus: item.initialStatus,
  }));
}

export interface CompactProblemSpec {
  id: string;
  title: string;
  patternId: string;
  patternName: string;
  difficulty: Difficulty;
  acceptance: number;
  status?: ProblemStatus;
  tags: string[];
  description: string;
  whyPattern: string;
  whyPatternHi?: string;
  examples: [string, string];
  hints: [string, string];
  pseudocode: string;
  fnName: string;
  paramNames?: string[];
  paramTypes?: ParamType[];
  returnType?: ReturnType;
  starterCode: string;
  solutionCode: string;
  cases: CaseInput[];
  hiddenCaseCount?: number;
  xpReward?: number;
  compareMode?: Problem['compareMode'];
}

export function buildProblem(spec: CompactProblemSpec): Problem {
  const defaultXp = spec.difficulty === 'E' ? 70 : spec.difficulty === 'M' ? 120 : 190;
  return {
    id: spec.id,
    title: spec.title,
    patternId: spec.patternId,
    patternName: spec.patternName,
    difficulty: spec.difficulty,
    acceptance: spec.acceptance,
    status: spec.status ?? 'unsolved',
    tags: spec.tags,
    description: spec.description,
    whyPattern: spec.whyPattern,
    whyPatternHi: spec.whyPatternHi,
    examples: [
      { title: 'EXAMPLE 1', text: spec.examples[0] },
      { title: 'EXAMPLE 2', text: spec.examples[1] },
    ],
    hints: spec.hints,
    pseudocode: spec.pseudocode,
    fnName: spec.fnName,
    paramNames: spec.paramNames,
    paramTypes: spec.paramTypes,
    returnType: spec.returnType,
    starterCode: spec.starterCode,
    solutionCode: spec.solutionCode,
    testCases: makeCases(spec.cases),
    hiddenCaseCount: spec.hiddenCaseCount ?? 2,
    xpReward: spec.xpReward ?? defaultXp,
    compareMode: spec.compareMode,
  };
}
