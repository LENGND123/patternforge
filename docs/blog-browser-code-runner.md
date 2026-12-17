# How I Built a Safe Browser Code Runner (and Multi-Language Judge) for PatternForge

When I started building **PatternForge** — an open-source DSA practice app focused on *recognizing algorithmic patterns before writing code* — the easiest way to run JavaScript in the browser was tempting:

```js
const fn = new Function(code + `; return ${fnName};`)();
fn(...args);
```

I shipped that in v0.1. Then a mentor asked one question:

> *"What happens if a user accidentally writes `while (true) {}` in a Sliding Window loop?"*

Because JavaScript runs UI rendering, input handling, and user scripts on the same main thread, an infinite loop freezes the entire browser tab. Neither `try/catch` nor `Promise.race()` can interrupt synchronous `while (true) {}` once it starts executing.

Here is how I fixed that cleanly — first with a killable **Web Worker sandbox**, and then by extending it to a single-shot **Python / C++ / Java judge** on Vercel.

---

## 1. Isolating Execution in a Web Worker with a Hard 2.0s Kill Switch

Instead of running user code in React's main thread, every **Run** or **Submit** spawns a dedicated module Worker (`src/workers/codeSandbox.worker.ts`) wrapped by `src/utils/codeRunner.ts`:

```ts
const worker = new Worker(
  new URL('../workers/codeSandbox.worker.ts', import.meta.url),
  { type: 'module' },
);

const timer = setTimeout(() => {
  worker.terminate(); // Hard-kills infinite loops without freezing the UI tab
  resolve({
    allPassed: false,
    timedOut: true,
    compileError: 'Time Limit Exceeded (2.0s execution cap)',
    results: failAllCases(),
  });
}, 2000);
```

### Three subtle edge cases that bit me early

1. **Double settlement (`timeout` vs `onmessage` race):** A slow solution finishing around `1999ms` can race with `setTimeout`. Using a `settled` boolean flag guarantees the Promise resolves exactly once and always cleans up both `clearTimeout(timer)` and `worker.terminate()`.
2. **Stale async results when a user re-runs quickly:** Clicking `Run` twice fast or switching problems mid-run can let an old worker reply overwrite newer UI state. Keeping a monotonically increasing `runEpochRef` in `ProblemEditorView.tsx` drops any response whose epoch doesn't match the latest trigger.
3. **In-place input mutation between test cases:** Problems like `Rotate Array` or `Sort Colors` mutate input arrays. Running `structuredClone(arg)` (with JSON fallback) before each test case stops Case 1 mutations from poisoning Case 2 or Case 3.

---

## 2. Keeping Code Evaluation Pure & Testable in Node

`codeEvaluator.ts` contains no DOM or Worker APIs — just:

- Scoped `console.log` capture per test case (`logs.slice(0, 20)`)
- Per-case `performance.now()` timing
- Structural comparators for problems where order does not matter:
  - `'unordered-nested'` (e.g., `3Sum` triplets)
  - `'unordered-groups'` (e.g., `Group Anagrams`)
  - Float tolerance (`1e-5`)

Keeping the evaluator pure meant our Node test suite (`npm test`) could verify **all 151 solutions** against visible + hidden test cases in `< 25ms`, while mocking `WorkerFactory` to test infinite-loop termination deterministically in CI.

---

## 3. Adding Python, C++, and Java Without Hitting API Rate Limits

Indian college placements run heavily on **C++**, **Java**, and **Python** — not JavaScript. Calling Judge0 or Piston once per test case (6+ cases per problem × Submit) immediately burns free-tier quotas and adds seconds of round-trip latency.

Instead, `api/execute.ts` + `api/_judge.mjs` compiles **one self-contained typed test driver** per submission:

1. Infers parameter and return types (`int`, `int[]`, `string[]`, `int[][]`, `string[][]`, etc.) via `resolveSignature()`.
2. Wraps the user's function or `class Solution` alongside typed case invocations printing sentinel stdout markers:
   ```text
   __PF_CASE__1__[0,1]
   __PF_CASE__2__[1,2]
   ```
3. Sends a single HTTP request to **Judge0** (with automatic **Piston** fallback), parses each marker line back into structured JSON, captures user `print` / `cout` / `System.out.println` stdout right before each marker, and compares results on the server with the same `deepEqual()` comparator.
4. Redacts hidden test inputs and outputs (`"Hidden test passed"` / `"Hidden test failed"`) before returning JSON to the browser.

---

## Try It & Read the Code

- **Live App:** https://patternforge-gilt.vercel.app
- **Source Code (MIT):** https://github.com/LENGND123/patternforge
- **Core Files:**
  - `src/workers/codeSandbox.worker.ts`
  - `src/utils/codeRunner.ts` & `src/utils/codeEvaluator.ts`
  - `api/execute.ts` & `api/_judge.mjs`
