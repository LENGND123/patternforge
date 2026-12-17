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
import {
  buildJudgeProgram,
  parseJudgeStdout,
} from '../src/utils/judgeHarness.ts';
import { getStarterCodeForLanguage, resolveSignature } from '../src/utils/languageTemplates.ts';

test('dataset has 10 patterns and 150+ problems with hidden cases and whyPattern', () => {
  assert.equal(PATTERN_NODES.length, 10);
  assert.equal(PROBLEMS.length >= 150, true, `Expected >= 150 problems, got ${PROBLEMS.length}`);

  const ids = new Set<string>();
  for (const problem of PROBLEMS) {
    assert.equal(ids.has(problem.id), false, `Duplicate problem id: ${problem.id}`);
    ids.add(problem.id);
    assert.ok(problem.whyPattern.trim().length > 10, `Missing whyPattern on ${problem.id}`);
    const hiddenCount = problem.testCases.filter((tc) => tc.hidden).length;
    assert.equal(hiddenCount >= 1, true, `Expected hidden test cases on ${problem.id}`);
    assert.equal(problem.testCases.some((tc) => !tc.hidden), true, `Expected visible test cases on ${problem.id}`);

    for (const lang of ['javascript', 'python', 'cpp', 'java'] as const) {
      const code = getStarterCodeForLanguage(problem, lang);
      assert.ok(code.includes(problem.fnName), `Starter for ${problem.id} (${lang}) missing ${problem.fnName}`);
    }
  }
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

test('judgeHarness generates Python/C++/Java drivers for all 151 problems and parses stdout markers', () => {
  for (const problem of PROBLEMS) {
    const sig = resolveSignature(problem);
    const cases = problem.testCases.slice(0, 2).map((tc) => ({ id: tc.id, args: tc.args }));
    for (const lang of ['python', 'cpp', 'java'] as const) {
      const src = buildJudgeProgram(
        { fnName: problem.fnName, paramTypes: sig.paramTypes, returnType: sig.returnType },
        lang,
        getStarterCodeForLanguage(problem, lang),
        cases,
      );
      assert.ok(src.includes(problem.fnName), `Judge driver for ${problem.id} (${lang}) missing fnName`);
      assert.ok(src.includes('__PF_CASE__'), `Judge driver for ${problem.id} (${lang}) missing marker`);
    }
  }

  const parsed = parseJudgeStdout(
    'debug line\n__PF_CASE__1__3\n__PF_CASE__2__[1,2]\n',
    [
      { id: 1, expected: 3 },
      { id: 2, expected: [2, 1] },
    ],
    'exact',
    40,
  );
  assert.equal(parsed.results[0]?.status, 'pass');
  assert.deepEqual(parsed.results[0]?.logs, ['debug line']);
  assert.equal(parsed.results[1]?.status, 'fail');
  assert.equal(parsed.allPassed, false);
});
