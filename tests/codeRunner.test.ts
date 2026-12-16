import assert from 'node:assert/strict';
import test from 'node:test';
import { PATTERN_NODES, PROBLEMS } from '../src/data/patternForgeData.ts';
import {
  runCustomInput,
  runCustomInputInSandbox,
  runSolutionCode,
  runSolutionCodeInSandbox,
  type SandboxWorkerLike,
} from '../src/utils/codeRunner.ts';

test('dataset matches expected 10 patterns and 25 problems', () => {
  assert.equal(PATTERN_NODES.length, 10);
  assert.equal(PROBLEMS.length, 25);
});

test('every problem solutionCode passes all of its testCases', () => {
  for (const problem of PROBLEMS) {
    const outcome = runSolutionCode(
      problem.solutionCode,
      problem.fnName,
      problem.testCases,
      problem.compareMode ?? 'exact',
    );
    assert.equal(
      outcome.allPassed,
      true,
      `Expected ${problem.id} solutionCode to pass all test cases. Results: ${JSON.stringify(outcome.results)}`,
    );
  }
});

test('Longest Substring starterCode has the single-if bug (Case 1 & 2 pass, Case 3 & 4 fail)', () => {
  const target = PROBLEMS.find((p) => p.id === 'longest-substring-without-repeating');
  assert.ok(target, 'Longest Substring problem must exist');

  const outcome = runSolutionCode(
    target.starterCode,
    target.fnName,
    target.testCases,
    target.compareMode ?? 'exact',
  );

  assert.equal(outcome.allPassed, false);
  assert.equal(outcome.results[0]?.status, 'pass');
  assert.equal(outcome.results[1]?.status, 'pass');
  assert.equal(outcome.results[2]?.status, 'fail');
  assert.equal(outcome.results[3]?.status, 'fail');
});

test('codeRunner captures console.log stdout and supports custom input', () => {
  const code = `function add(a, b) { console.log("sum", a + b); return a + b; }`;
  const out = runCustomInput(code, 'add', '2, 5');
  assert.equal(out.ok, true);
  assert.equal(out.outputDisplay, '7');
  assert.deepEqual(out.logs, ['sum 7']);
});

test('Web Worker sandbox terminates runaway execution on timeout (infinite loop guard)', async () => {
  let terminated = false;
  const hangingWorkerFactory = (): SandboxWorkerLike => ({
    onmessage: null,
    onerror: null,
    postMessage() {
      // Simulate infinite loop: never responds
    },
    terminate() {
      terminated = true;
    },
  });

  const target = PROBLEMS[0]!;
  const suiteOutcome = await runSolutionCodeInSandbox(
    'function lengthOfLongestSubstring() { while (true) {} }',
    target.fnName,
    target.testCases,
    'exact',
    30,
    hangingWorkerFactory,
  );

  assert.equal(terminated, true);
  assert.equal(suiteOutcome.allPassed, false);
  assert.equal(suiteOutcome.timedOut, true);
  assert.match(suiteOutcome.compileError ?? '', /Time Limit Exceeded/);
  assert.equal(suiteOutcome.results.every((r) => r.status === 'fail'), true);

  let customTerminated = false;
  const customHangingFactory = (): SandboxWorkerLike => ({
    onmessage: null,
    onerror: null,
    postMessage() {},
    terminate() {
      customTerminated = true;
    },
  });

  const customOutcome = await runCustomInputInSandbox(
    'function f() { while (true) {} }',
    'f',
    '"abc"',
    30,
    customHangingFactory,
  );

  assert.equal(customTerminated, true);
  assert.equal(customOutcome.ok, false);
  assert.equal(customOutcome.timedOut, true);
  assert.match(customOutcome.error ?? '', /Time Limit Exceeded/);
});

test('Web Worker sandbox handles worker errors cleanly', async () => {
  let terminated = false;
  const errorWorkerFactory = (): SandboxWorkerLike => {
    const worker: SandboxWorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage() {
        queueMicrotask(() => {
          worker.onerror?.({ message: 'Out of memory' } as ErrorEvent);
        });
      },
      terminate() {
        terminated = true;
      },
    };
    return worker;
  };

  const target = PROBLEMS[0]!;
  const outcome = await runSolutionCodeInSandbox(
    target.solutionCode,
    target.fnName,
    target.testCases,
    'exact',
    500,
    errorWorkerFactory,
  );

  assert.equal(terminated, true);
  assert.equal(outcome.allPassed, false);
  assert.equal(outcome.compileError, 'Out of memory');
});
