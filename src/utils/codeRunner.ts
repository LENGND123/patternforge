import type { CaseStatus, TestCase } from '../types';

export interface CaseResult {
  id: number;
  status: CaseStatus;
  actualDisplay: string;
  error?: string;
}

function cloneArg<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeTriplets(val: unknown): unknown {
  if (!Array.isArray(val)) return val;
  if (val.every((item) => Array.isArray(item))) {
    return val
      .map((arr) => [...(arr as number[])].sort((a, b) => a - b))
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  return val;
}

function deepEqual(a: unknown, b: unknown, problemId: string): boolean {
  if (problemId === '3sum') {
    return JSON.stringify(normalizeTriplets(a)) === JSON.stringify(normalizeTriplets(b));
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-5;
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

export function formatOutput(val: unknown): string {
  if (val === undefined) return 'undefined';
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function runSolutionCode(
  code: string,
  fnName: string,
  testCases: TestCase[],
  problemId: string,
): { results: CaseResult[]; allPassed: boolean; compileError?: string } {
  let compiledFn: (...args: unknown[]) => unknown;
  try {
    const factory = new Function(
      `${code}\n; return typeof ${fnName} === 'function' ? ${fnName} : null;`,
    );
    const fn = factory() as ((...args: unknown[]) => unknown) | null;
    if (!fn) {
      return {
        results: testCases.map((tc) => ({
          id: tc.id,
          status: 'fail',
          actualDisplay: '—',
          error: `Function "${fnName}" not found.`,
        })),
        allPassed: false,
        compileError: `Define function ${fnName}(...) to run tests.`,
      };
    }
    compiledFn = fn;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      results: testCases.map((tc) => ({
        id: tc.id,
        status: 'fail',
        actualDisplay: '—',
        error: msg,
      })),
      allPassed: false,
      compileError: msg,
    };
  }

  const results: CaseResult[] = testCases.map((tc) => {
    try {
      const clonedArgs = tc.args.map((arg) => cloneArg(arg));
      const actual = compiledFn(...clonedArgs);
      const passed = deepEqual(actual, tc.expected, problemId);
      return {
        id: tc.id,
        status: passed ? 'pass' : 'fail',
        actualDisplay: formatOutput(actual),
      };
    } catch (err) {
      return {
        id: tc.id,
        status: 'fail',
        actualDisplay: 'Error',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  return {
    results,
    allPassed: results.every((r) => r.status === 'pass'),
  };
}
