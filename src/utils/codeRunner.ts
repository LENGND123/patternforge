import type { Problem, TestCase } from '../types.ts';
import type { SandboxRequest, SandboxResponse } from '../workers/codeSandbox.worker.ts';
import {
  evaluateCustomInput,
  evaluateSolution,
  formatOutput,
  type CaseResult,
  type CustomEvaluationResult,
  type SuiteEvaluationResult,
} from './codeEvaluator.ts';

export {
  evaluateCustomInput as runCustomInput,
  evaluateSolution as runSolutionCode,
  formatOutput,
  type CaseResult,
  type CustomEvaluationResult,
  type SuiteEvaluationResult,
};

export const DEFAULT_SANDBOX_TIMEOUT_MS = 2000;

export interface SandboxWorkerLike {
  postMessage: (message: SandboxRequest) => void;
  terminate: () => void;
  onmessage: ((event: MessageEvent<SandboxResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
}

export type WorkerFactory = () => SandboxWorkerLike;

function createDefaultWorker(): SandboxWorkerLike {
  return new Worker(new URL('../workers/codeSandbox.worker.ts', import.meta.url), {
    type: 'module',
  });
}

let nextRequestId = 1;

function executeInWorker<T>(
  request: SandboxRequest,
  timeoutMs: number,
  onTimeout: () => T,
  onWorkerError: (message: string) => T,
  extract: (response: SandboxResponse) => T | null,
  workerFactory: WorkerFactory = createDefaultWorker,
): Promise<T> {
  if (typeof Worker === 'undefined' && workerFactory === createDefaultWorker) {
    // Fallback for non-browser test runtimes without global Worker
    if (request.type === 'run-suite') {
      return Promise.resolve(
        evaluateSolution(
          request.code,
          request.fnName,
          request.testCases,
          request.compareMode,
        ) as unknown as T,
      );
    }
    return Promise.resolve(
      evaluateCustomInput(
        request.code,
        request.fnName,
        request.rawArgsJson,
      ) as unknown as T,
    );
  }

  return new Promise<T>((resolve) => {
    const worker = workerFactory();
    let settled = false;

    const cleanup = () => {
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(onTimeout());
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<SandboxResponse>) => {
      if (settled) return;
      const result = extract(event.data);
      if (result === null) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(result);
    };

    worker.onerror = (event: ErrorEvent) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(onWorkerError(event.message || 'Worker execution failed.'));
    };

    worker.postMessage(request);
  });
}

export function runSolutionCodeInSandbox(
  code: string,
  fnName: string,
  testCases: TestCase[],
  compareMode: Problem['compareMode'] = 'exact',
  timeoutMs: number = DEFAULT_SANDBOX_TIMEOUT_MS,
  workerFactory: WorkerFactory = createDefaultWorker,
): Promise<SuiteEvaluationResult> {
  const requestId = nextRequestId++;
  const timeoutLabel = (timeoutMs / 1000).toFixed(1);

  return executeInWorker<SuiteEvaluationResult>(
    { type: 'run-suite', requestId, code, fnName, testCases, compareMode },
    timeoutMs,
    () => ({
      results: testCases.map((tc) => ({
        id: tc.id,
        status: 'fail',
        actualDisplay: 'Timeout',
        logs: [],
        runtimeMs: timeoutMs,
        error: `Time Limit Exceeded (${timeoutLabel}s)`,
      })),
      allPassed: false,
      timedOut: true,
      compileError: `Time Limit Exceeded (${timeoutLabel}s) — possible infinite loop detected; execution stopped in Web Worker sandbox.`,
    }),
    (message) => ({
      results: testCases.map((tc) => ({
        id: tc.id,
        status: 'fail',
        actualDisplay: 'Error',
        logs: [],
        runtimeMs: 0,
        error: message,
      })),
      allPassed: false,
      compileError: message,
    }),
    (response) =>
      response.type === 'run-suite' && response.requestId === requestId
        ? response.payload
        : null,
    workerFactory,
  );
}

export function runCustomInputInSandbox(
  code: string,
  fnName: string,
  rawArgsJson: string,
  timeoutMs: number = DEFAULT_SANDBOX_TIMEOUT_MS,
  workerFactory: WorkerFactory = createDefaultWorker,
): Promise<CustomEvaluationResult> {
  const requestId = nextRequestId++;
  const timeoutLabel = (timeoutMs / 1000).toFixed(1);

  return executeInWorker<CustomEvaluationResult>(
    { type: 'run-custom', requestId, code, fnName, rawArgsJson },
    timeoutMs,
    () => ({
      ok: false,
      outputDisplay: 'Timeout',
      logs: [],
      runtimeMs: timeoutMs,
      timedOut: true,
      error: `Time Limit Exceeded (${timeoutLabel}s) — possible infinite loop detected; execution stopped in Web Worker sandbox.`,
    }),
    (message) => ({
      ok: false,
      outputDisplay: 'Error',
      logs: [],
      runtimeMs: 0,
      error: message,
    }),
    (response) =>
      response.type === 'run-custom' && response.requestId === requestId
        ? response.payload
        : null,
    workerFactory,
  );
}
