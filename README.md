# PatternForge

**Pattern pehchano, phir solve karo.** — **10 patterns, 25 runnable JS problems**, interactive pointer visualizers, and an isolated Web Worker code sandbox.

**Live App:** https://patternforge-gilt.vercel.app  
**Repository:** https://github.com/LENGND123/patternforge

---

## Screenshots

| Pattern Map & Rule-Based Coach | Pattern Guide & 2-Min Pointer Visual |
| --- | --- |
| ![Pattern Map](docs/screenshots/pattern-map.png) | ![Pattern Guide and Visual Stepper](docs/screenshots/pattern-page.png) |

| Problem + Web Worker Editor | Leaderboard (Simulated Demo) |
| --- | --- |
| ![Problem and Code Editor](docs/screenshots/problem-editor.png) | ![Leaderboard](docs/screenshots/leaderboard.png) |

---

## What Runs Live vs. Simulated

PatternForge is a client-only frontend application with no backend server. To keep expectations clear:

- **Live in-browser:**
  - **Code execution & test runner:** Solutions execute inside a dedicated Web Worker (`src/workers/codeSandbox.worker.ts`) with a `2.0s` timeout (`worker.terminate()`) so infinite loops like `while (true) {}` stop cleanly without freezing the browser tab.
  - **Custom inputs & stdout:** Arbitrary JSON argument testing (`Custom input`) and `console.log` capture per test case.
  - **Interactive 2-min pointer visualizers:** Step-by-step dry-run playback (`Prev`, `Play`, `Next`) across `Arrays`, `Hashing`, `Two Pointers`, `Sliding Window`, and `Binary Search`.
  - **Progression & persistence:** Solved problem tracking, XP/level calculations, per-problem code edits, hint counters, and downstream pattern unlocking persist in `localStorage` (`patternforge_state_v1`).
- **Simulated / Rule-based (no backend or external LLM):**
  - **AI Tutor (`RULE-BASED`):** Matches user questions and quick prompts using deterministic local rules in `buildTutorReply` (`src/App.tsx`).
  - **Leaderboard & Friends (`SIMULATED DEMO` / `SIMULATED FRIENDS`):** Uses static demo peer entries in `src/data/patternForgeData.ts`, dynamically re-ranking `You · Nawazish` from your local solved count and XP.

---

## Architecture

```text
patternforge/
├── index.html                        # SEO metadata, Open Graph/Twitter cards, <noscript> fallback
├── public/
│   ├── favicon.svg
│   └── og-preview.png                # 1200×630 link-preview image
├── src/
│   ├── App.tsx                       # Root state, localStorage sync, pattern unlock derivation
│   ├── types.ts                      # Core domain types (PatternNode, Problem, TestCase, VisualStep)
│   ├── index.css                     # Tailwind v4 @theme design tokens & radial glow helpers
│   ├── data/
│   │   └── patternForgeData.ts       # 10 patterns, 25 runnable JS problems, visualizer steps, demo peers
│   ├── components/
│   │   ├── Navbar.tsx                # Pill navigation, streak/XP pills, level & reset popover
│   │   └── PatternVisualizer.tsx     # Interactive L/R pointer stepper for pattern guides
│   ├── views/
│   │   ├── PatternMapView.tsx        # Hero card, 10-day streak ring, SVG dependency graph, AI tutor
│   │   ├── PatternPageView.tsx       # Pattern progress, filters, guide + visual, problem checklist
│   │   ├── PracticeView.tsx          # Searchable (/), sortable, filterable problem catalog
│   │   ├── ProblemEditorView.tsx     # Split problem/editor, hints, custom input, Run/Submit flow
│   │   └── LeaderboardView.tsx       # Podium & table for This week / All time / Friends
│   ├── utils/
│   │   ├── codeEvaluator.ts          # Pure JS test & custom-input evaluator with console.log capture
│   │   └── codeRunner.ts             # Web Worker orchestrator with 2.0s timeout + termination guard
│   └── workers/
│       └── codeSandbox.worker.ts     # Isolated Worker thread running codeEvaluator
└── tests/
    └── codeRunner.test.ts            # Node test suite verifying all 25 problems & timeout guard
```

### Code Execution Flow

```text
ProblemEditorView (Run / Submit)
  └─▶ runSolutionCodeInSandbox() [src/utils/codeRunner.ts]
        ├─▶ Spawns Worker (codeSandbox.worker.ts) & starts 2.0s timer
        ├─▶ Worker runs evaluateSolution() with scoped console.log & performance.now()
        ├─▶ Normal completion ─▶ clears timer, terminates worker, returns CaseResult[]
        └─▶ Timeout (e.g. while(true){}) ─▶ worker.terminate(), returns Time Limit Exceeded
```

---

## Local Development & Tests

```bash
npm install
npm test        # Runs Node test suite (10 patterns, 25 solutions, starter bug, Worker timeout)
npm run dev     # Starts Vite dev server at http://localhost:5173
npm run build   # Typechecks (tsc -b) and builds dist/ + worker bundle
```
