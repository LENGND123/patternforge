import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PATTERN_NODES, PROBLEMS } from '../src/data/patternForgeData.ts';
import { PLACEMENT_TRACKS } from '../src/data/placementTracks.ts';
import { getAnalyticsProviders, getLocalFunnelCounts, trackEvent } from '../src/utils/analytics.ts';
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
} from '../api/_judge.mjs';
import {
  enforcePostOriginAndRateLimit,
  getCachedJudgeResult,
  setCachedJudgeResult,
} from '../api/_guard.mjs';
import { getPatternLocalization, getWhyPatternText } from '../src/utils/hinglish.ts';
import { getStarterCodeForLanguage, resolveSignature } from '../src/utils/languageTemplates.ts';
import {
  applyPatternGuess,
  createEmptyAccuracyStats,
  getAccuracyPercentage,
  getPatternQuizOptions,
} from '../src/utils/patternRecognition.ts';
import {
  createInitialReviews,
  getDueReviews,
  recordReviewOutcome,
  recordStruggleEvent,
} from '../src/utils/spacedRepetition.ts';

const HIDDEN_CASES = JSON.parse(
  readFileSync(new URL('../server/hiddenCases.json', import.meta.url), 'utf8'),
) as Record<string, Array<{ id: number; args: unknown[]; expected: unknown }>>;

test('dataset has 10 patterns, 150+ problems, server-only hidden cases, and whyPattern', () => {
  assert.equal(PATTERN_NODES.length, 10);
  assert.equal(PROBLEMS.length >= 150, true, `Expected >= 150 problems, got ${PROBLEMS.length}`);

  const ids = new Set<string>();
  for (const problem of PROBLEMS) {
    assert.equal(ids.has(problem.id), false, `Duplicate problem id: ${problem.id}`);
    ids.add(problem.id);
    assert.ok(problem.whyPattern.trim().length > 10, `Missing whyPattern on ${problem.id}`);
    // Client bundle must NEVER contain hidden test case objects
    assert.equal(
      problem.testCases.some((tc) => tc.hidden),
      false,
      `Found hidden test case inside client src bundle for ${problem.id}`,
    );
    const serverHidden = HIDDEN_CASES[problem.id] ?? [];
    assert.equal(serverHidden.length >= 1, true, `Expected server hidden cases for ${problem.id}`);
    assert.equal(problem.testCases.length >= 1, true, `Expected visible cases for ${problem.id}`);

    for (const lang of ['javascript', 'python', 'cpp', 'java'] as const) {
      const code = getStarterCodeForLanguage(problem, lang);
      assert.ok(code.includes(problem.fnName), `Starter for ${problem.id} (${lang}) missing ${problem.fnName}`);
    }
  }
});

test('every problem solutionCode passes all visible and server-only hidden cases', () => {
  for (const problem of PROBLEMS) {
    const serverHidden = (HIDDEN_CASES[problem.id] ?? []).map((hc) => ({
      id: hc.id,
      label: `Hidden ${hc.id}`,
      args: hc.args,
      inputDisplay: 'hidden',
      expected: hc.expected,
      expectedDisplay: 'hidden',
      hidden: true,
    }));
    const fullSuite = [...problem.testCases, ...serverHidden];
    const outcome = runSolutionCode(
      problem.solutionCode,
      problem.fnName,
      fullSuite,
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

test('judgeHarness generates JS/Python/C++/Java drivers for all 151 problems and caches results', async () => {
  for (const problem of PROBLEMS) {
    const sig = resolveSignature(problem);
    const cases = problem.testCases.slice(0, 2).map((tc) => ({ id: tc.id, args: tc.args }));
    for (const lang of ['javascript', 'python', 'cpp', 'java'] as const) {
      const src = buildJudgeProgram(
        { fnName: problem.fnName, paramTypes: sig.paramTypes, returnType: sig.returnType },
        lang,
        getStarterCodeForLanguage(problem, lang),
        cases,
      );
      assert.ok(src.includes(problem.fnName), `Judge driver for ${problem.id} (${lang}) missing fnName`);
      assert.ok(src.includes('__PF_CASE__'), `Judge driver for ${problem.id} (${lang}) missing marker`);
      if (lang === 'java') {
        assert.equal(src.includes('instanceof String s'), false, 'Java driver must stay Java 13 compatible');
      }
    }
  }

  await setCachedJudgeResult('cache-test-key', { allPassed: true, provider: 'judge0-ce' }, 60);
  const hit = await getCachedJudgeResult('cache-test-key');
  assert.deepEqual(hit, { allPassed: true, provider: 'judge0-ce' });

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

test('Phase 3: placement tracks, pattern recognition quiz, spaced repetition, and Hinglish toggle', () => {
  const problemIds = new Set(PROBLEMS.map((p) => p.id));
  assert.equal(PLACEMENT_TRACKS.length, 4);
  for (const track of PLACEMENT_TRACKS) {
    assert.equal(track.problemIds.length >= 20, true, `Track ${track.id} needs >= 20 problems`);
    for (const id of track.problemIds) {
      assert.equal(problemIds.has(id), true, `Track ${track.id} references unknown id: ${id}`);
    }
  }

  for (const problem of PROBLEMS) {
    const options = getPatternQuizOptions(problem, PATTERN_NODES);
    assert.equal(options.length, 4);
    assert.equal(new Set(options.map((o) => o.id)).size, 4);
    assert.equal(options.some((o) => o.id === problem.patternId), true);
    assert.ok(getWhyPatternText(problem, 'en').length > 10);
    assert.ok(getWhyPatternText(problem, 'hinglish').length > 10);
  }

  for (const pat of PATTERN_NODES) {
    const en = getPatternLocalization(pat, 'en');
    const hi = getPatternLocalization(pat, 'hinglish');
    assert.ok(en.subtitle.length > 10);
    assert.ok(hi.subtitle.length > 10);
  }

  let stats = createEmptyAccuracyStats();
  stats = applyPatternGuess(stats, 'sliding-window', true);
  stats = applyPatternGuess(stats, 'arrays', false);
  assert.equal(stats.attempts, 2);
  assert.equal(stats.correct, 1);
  assert.equal(getAccuracyPercentage(stats), 50);

  const now = 1_700_000_000_000;
  let reviews = createInitialReviews(PROBLEMS, now);
  assert.equal(getDueReviews(reviews, now).length >= 3, true);
  reviews = recordStruggleEvent(reviews, 'two-sum', 'wrong_pattern', now);
  assert.equal(
    getDueReviews(reviews, now).some((r) => r.problemId === 'two-sum'),
    true,
  );
  reviews = recordReviewOutcome(reviews, 'two-sum', 'good', now);
  assert.equal(
    getDueReviews(reviews, now).some((r) => r.problemId === 'two-sum'),
    false,
  );
});

test('Phase 4: analytics helper tracks funnel counters and custom Plausible events safely', () => {
  const providers = getAnalyticsProviders();
  assert.equal(typeof providers.posthog, 'boolean');
  assert.equal(typeof providers.plausible, 'boolean');

  const store = new Map<string, string>();
  const plausibleCalls: Array<{ name: string; props?: unknown }> = [];
  const prevWindow = globalThis.window;
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: { href: 'https://patternforge-gilt.vercel.app/', pathname: '/' },
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      plausible: (name: string, options?: { props?: unknown }) => {
        plausibleCalls.push({ name, props: options?.props });
      },
    },
  });

  try {
    trackEvent('pattern_quiz_answered', { problemId: 'two-sum', isCorrect: true });
    trackEvent('code_submit', { problemId: 'two-sum', allPassed: true });
    trackEvent('code_submit', { problemId: 'two-sum', allPassed: true });

    const counts = getLocalFunnelCounts();
    assert.equal(counts.pattern_quiz_answered, 1);
    assert.equal(counts.code_submit, 2);
    assert.equal(plausibleCalls.length, 3);
    assert.equal(plausibleCalls[0]?.name, 'pattern_quiz_answered');
  } finally {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: prevWindow,
    });
  }
});

test('API security guard enforces POST, allowed Origin, and sliding-window 429 limit', async () => {
  const createRes = () => {
    const headers: Record<string, string> = {};
    let statusCode = 200;
    let body: unknown = null;
    return {
      headers,
      get statusCode() {
        return statusCode;
      },
      get body() {
        return body;
      },
      setHeader(k: string, v: string) {
        headers[k] = v;
      },
      status(code: number) {
        statusCode = code;
        return {
          json(payload: unknown) {
            body = payload;
            return payload;
          },
        };
      },
    };
  };

  // Non-POST rejected with 405
  const getRes = createRes();
  const getAllowed = await enforcePostOriginAndRateLimit(
    { method: 'GET', headers: { origin: 'https://patternforge-gilt.vercel.app' } },
    getRes,
    { prefix: 'test-get', maxPerMin: 2 },
  );
  assert.equal(getAllowed, false);
  assert.equal(getRes.statusCode, 405);

  // Unknown Origin rejected with 403
  const evilRes = createRes();
  const evilAllowed = await enforcePostOriginAndRateLimit(
    { method: 'POST', headers: { origin: 'https://evil-site.example' } },
    evilRes,
    { prefix: 'test-evil', maxPerMin: 2 },
  );
  assert.equal(evilAllowed, false);
  assert.equal(evilRes.statusCode, 403);

  // Valid Origin allowed up to maxPerMin, then 429
  for (let i = 0; i < 2; i++) {
    const okRes = createRes();
    const ok = await enforcePostOriginAndRateLimit(
      {
        method: 'POST',
        headers: {
          origin: 'https://patternforge-gilt.vercel.app',
          'x-forwarded-for': '203.0.113.42',
        },
      },
      okRes,
      { prefix: 'test-rl', maxPerMin: 2 },
    );
    assert.equal(ok, true);
    assert.equal(okRes.headers['Access-Control-Allow-Origin'], 'https://patternforge-gilt.vercel.app');
  }

  const limitRes = createRes();
  const over = await enforcePostOriginAndRateLimit(
    {
      method: 'POST',
      headers: {
        origin: 'https://patternforge-gilt.vercel.app',
        'x-forwarded-for': '203.0.113.42',
      },
    },
    limitRes,
    { prefix: 'test-rl', maxPerMin: 2 },
  );
  assert.equal(over, false);
  assert.equal(limitRes.statusCode, 429);
});

test('Web Worker sandbox locks down network and storage globals at top of file', () => {
  const workerSource = readFileSync(
    new URL('../src/workers/codeSandbox.worker.ts', import.meta.url),
    'utf8',
  );
  for (const api of [
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'EventSource',
    'importScripts',
    'indexedDB',
    'caches',
  ]) {
    assert.ok(workerSource.includes(`'${api}'`), `Worker must disable ${api}`);
  }
  assert.ok(workerSource.includes('Object.defineProperty(self, k'));
});

test('Judge0 client uses base64_encoded=true to preserve non-UTF8 compiler errors', () => {
  const executeSource = readFileSync(new URL('../api/execute.ts', import.meta.url), 'utf8');
  assert.ok(executeSource.includes('base64_encoded=true&wait=true'));
  assert.ok(executeSource.includes("Buffer.from(sourceCode, 'utf8').toString('base64')"));
});
