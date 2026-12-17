# Contributing to PatternForge

Thanks for helping make **PatternForge** better for students and engineers preparing for coding interviews!

## Local Setup

```bash
git clone https://github.com/LENGND123/patternforge.git
cd patternforge
npm install
npm test      # Runs full dataset, SM-2, quiz, judge harness, and Worker timeout checks
npm run dev   # Starts Vite dev server at http://localhost:5173
```

Optional environment variables can be copied from `.env.example` into `.env.local` (the app works out-of-the-box without keys in local fallback mode).

---

## Ways to Contribute (`good first issue` Ideas)

1. **Add a New Problem**
   - Add problems to the matching file under `src/data/problems/` using `buildProblem(...)` in `src/data/problems/problemBuilder.ts`.
   - Every problem **must** include:
     - Clear `description` and 2 `examples`
     - `whyPattern` (one sharp sentence explaining *why* that pattern beats brute force)
     - 2 progressive `hints` + `pseudocode`
     - Working `solutionCode`
     - At least 4 visible test cases and **1–2 hidden test cases** (`hidden: true`)
   - Run `npm test` — it automatically executes every `solutionCode` against all visible + hidden cases and checks Python/C++/Java starter/judge driver generation!

2. **Add an Interactive 2-Minute Pattern Visualizer**
   - Check `visual` definitions in `src/data/patternForgeData.ts` (`Arrays`, `Hashing`, `Two Pointers`, `Sliding Window`, `Binary Search`, `Linked List`, `Stack`).
   - Adding a `visual` walkthrough to `Trees`, `Graphs`, or `DP` is a great `good first issue`.

3. **Improve Hinglish Explanations**
   - Refine `src/utils/hinglish.ts` or add bespoke Hinglish phrasing to pattern guides in `src/data/patternForgeData.ts`.

4. **Multi-Language Driver / Edge-Case Hardening**
   - Inspect `api/_judge.mjs` and `src/utils/languageTemplates.ts` and add unit tests in `tests/codeRunner.test.ts`.

---

## Pull Request Checklist

- [ ] `npm test` passes with zero failures (`8/8`+ suites)
- [ ] `npx tsc --noEmit -p tsconfig.api.json` passes cleanly
- [ ] `npm run build` succeeds (`exportJudgeCatalog.mjs && tsc -b && vite build`)
- [ ] Screenshots or brief reproduction notes included for UI changes
