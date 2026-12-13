import assert from 'node:assert/strict';
import test from 'node:test';
import { PROBLEMS } from '../src/data/patternForgeData.ts';
import { runCustomInput, runSolutionCode } from '../src/utils/codeRunner.ts';

test('every problem solutionCode passes all of its testCases', () => {
  assert.ok(PROBLEMS.length >= 18, `Expected at least 18 problems, got ${PROBLEMS.length}`);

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
