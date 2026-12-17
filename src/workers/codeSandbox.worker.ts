// Lock down network & storage globals inside the sandboxed Worker before any user code runs
for (const k of [
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'importScripts',
  'indexedDB',
  'caches',
]) {
  try {
    Object.defineProperty(self, k, {
      value: undefined,
      writable: false,
      configurable: false,
    });
  } catch {
    // Some runtimes mark specific worker globals non-configurable
  }
}

import type { Problem, TestCase } from '../types';
import {
  evaluateCustomInput,
  evaluateSolution,
  type CustomEvaluationResult,
  type SuiteEvaluationResult,
} from '../utils/codeEvaluator';

export type SandboxRequest =
  | {
      type: 'run-suite';
      requestId: number;
      code: string;
      fnName: string;
      testCases: TestCase[];
      compareMode: Problem['compareMode'];
    }
  | {
      type: 'run-custom';
      requestId: number;
      code: string;
      fnName: string;
      rawArgsJson: string;
    };

export type SandboxResponse =
  | { type: 'run-suite'; requestId: number; payload: SuiteEvaluationResult }
  | { type: 'run-custom'; requestId: number; payload: CustomEvaluationResult };

self.onmessage = (event: MessageEvent<SandboxRequest>) => {
  const msg = event.data;
  if (msg.type === 'run-suite') {
    const payload = evaluateSolution(msg.code, msg.fnName, msg.testCases, msg.compareMode);
    const response: SandboxResponse = { type: 'run-suite', requestId: msg.requestId, payload };
    self.postMessage(response);
    return;
  }

  if (msg.type === 'run-custom') {
    const payload = evaluateCustomInput(msg.code, msg.fnName, msg.rawArgsJson);
    const response: SandboxResponse = { type: 'run-custom', requestId: msg.requestId, payload };
    self.postMessage(response);
  }
};
