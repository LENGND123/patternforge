import type { CaseStatus, Problem, TestCase } from '../types.ts';

export interface CaseResult {
  id: number;
  status: CaseStatus;
  actualDisplay: string;
  logs: string[];
  runtimeMs: number;
  error?: string;
}

export interface SuiteEvaluationResult {
  results: CaseResult[];
  allPassed: boolean;
  compileError?: string;
  timedOut?: boolean;
}

export interface CustomEvaluationResult {
  ok: boolean;
  outputDisplay: string;
  logs: string[];
  runtimeMs: number;
  error?: string;
  timedOut?: boolean;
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

function normalizeStringGroups(val: unknown): unknown {
  if (!Array.isArray(val)) return val;
  if (val.every((item) => Array.isArray(item))) {
    return val
      .map((arr) => [...(arr as string[])].sort())
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  return val;
}

export function deepEqual(
  a: unknown,
  b: unknown,
  compareMode: Problem['compareMode'] = 'exact',
): boolean {
  if (compareMode === 'unordered-nested') {
    return JSON.stringify(normalizeTriplets(a)) === JSON.stringify(normalizeTriplets(b));
  }
  if (compareMode === 'unordered-groups') {
    return (
      JSON.stringify(normalizeStringGroups(a)) ===
      JSON.stringify(normalizeStringGroups(b))
    );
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

export function evaluateSolution(
  code: string,
  fnName: string,
  testCases: TestCase[],
  compareMode: Problem['compareMode'] = 'exact',
): SuiteEvaluationResult {
  let compiledFactory: (
    scopedConsole: { log: (...args: unknown[]) => void },
  ) => ((...args: unknown[]) => unknown) | null;

  try {
    compiledFactory = new Function(
      'console',
      `${code}\n; return typeof ${fnName} === 'function' ? ${fnName} : null;`,
    ) as typeof compiledFactory;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      results: testCases.map((tc) => ({
        id: tc.id,
        status: 'fail',
        actualDisplay: '—',
        logs: [],
        runtimeMs: 0,
        error: msg,
      })),
      allPassed: false,
      compileError: msg,
    };
  }

  const results: CaseResult[] = testCases.map((tc) => {
    const logs: string[] = [];
    const scopedConsole = {
      log: (...args: unknown[]) => {
        if (logs.length < 20) {
          logs.push(args.map((a) => (typeof a === 'string' ? a : formatOutput(a))).join(' '));
        }
      },
    };

    const start = performance.now();
    try {
      const fn = compiledFactory(scopedConsole);
      if (!fn) {
        return {
          id: tc.id,
          status: 'fail',
          actualDisplay: '—',
          logs,
          runtimeMs: 0,
          error: `Function "${fnName}" not found.`,
        };
      }
      const clonedArgs = tc.args.map((arg: unknown) => cloneArg(arg));
      const actual = fn(...clonedArgs);
      const elapsed = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
      const passed = deepEqual(actual, tc.expected, compareMode);
      return {
        id: tc.id,
        status: passed ? 'pass' : 'fail',
        actualDisplay: formatOutput(actual),
        logs,
        runtimeMs: elapsed,
      };
    } catch (err) {
      const elapsed = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
      return {
        id: tc.id,
        status: 'fail',
        actualDisplay: 'Error',
        logs,
        runtimeMs: elapsed,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  const missingFn = results.every((r) => r.error === `Function "${fnName}" not found.`);

  return {
    results,
    allPassed: results.every((r) => r.status === 'pass'),
    compileError: missingFn ? `Define function ${fnName}(...) to run tests.` : undefined,
  };
}

export function parseArgsArray(
  rawArgsJson: string,
): { ok: true; args: unknown[] } | { ok: false; error: string } {
  try {
    return { ok: true, args: JSON.parse(`[${rawArgsJson}]`) as unknown[] };
  } catch (err) {
    return {
      ok: false,
      error: `Invalid input JSON: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export function evaluateCustomInput(
  code: string,
  fnName: string,
  rawArgsJson: string,
): CustomEvaluationResult {
  const parsed = parseArgsArray(rawArgsJson);
  if (!parsed.ok) {
    return {
      ok: false,
      outputDisplay: '—',
      logs: [],
      runtimeMs: 0,
      error: parsed.error,
    };
  }
  const parsedArgs = parsed.args;

  const logs: string[] = [];
  const scopedConsole = {
    log: (...args: unknown[]) => {
      if (logs.length < 20) {
        logs.push(args.map((a) => (typeof a === 'string' ? a : formatOutput(a))).join(' '));
      }
    },
  };

  const start = performance.now();
  try {
    const factory = new Function(
      'console',
      `${code}\n; return typeof ${fnName} === 'function' ? ${fnName} : null;`,
    ) as (c: typeof scopedConsole) => ((...args: unknown[]) => unknown) | null;
    const fn = factory(scopedConsole);
    if (!fn) {
      return {
        ok: false,
        outputDisplay: '—',
        logs,
        runtimeMs: 0,
        error: `Function "${fnName}" not found.`,
      };
    }
    const result = fn(...parsedArgs);
    const runtimeMs = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
    return {
      ok: true,
      outputDisplay: formatOutput(result),
      logs,
      runtimeMs,
    };
  } catch (err) {
    const runtimeMs = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
    return {
      ok: false,
      outputDisplay: 'Error',
      logs,
      runtimeMs,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
