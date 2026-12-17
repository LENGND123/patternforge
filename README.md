# PatternForge

**Pattern pehchano, phir solve karo.** — **10 patterns, 151 runnable problems** across **JavaScript, Python, C++, and Java**, hidden test suites, "Why this pattern?" insights, interactive pointer visualizers, Gemini 4 AI Tutor integration, and Supabase Auth + Cloud Leaderboard.

**Live App:** https://patternforge-gilt.vercel.app  
**Repository:** https://github.com/LENGND123/patternforge

---

## Screenshots

| Pattern Map & AI Tutor | Pattern Guide & 2-Min Pointer Visual |
| --- | --- |
| ![Pattern Map](docs/screenshots/pattern-map.png) | ![Pattern Guide and Visual Stepper](docs/screenshots/pattern-page.png) |

| Multi-Language Problem & Editor | Leaderboard & Friends Rankings |
| --- | --- |
| ![Problem and Code Editor](docs/screenshots/problem-editor.png) | ![Leaderboard](docs/screenshots/leaderboard.png) |

---

## What Runs Live vs. Fallback Modes

- **151 Problems Across 10 Patterns (`Arrays`, `Hashing`, `Two Pointers`, `Sliding Window`, `Binary Search`, `Linked List`, `Stack`, `Trees`, `Graphs`, `Dynamic Programming`):**
  - Every problem includes visible sample cases (`Run`), **hidden test cases** evaluated strictly on `Submit`, and a collapsible **"Why this pattern?"** explanation.
- **Multi-Language Execution (`JavaScript`, `Python`, `C++`, `Java`):**
  - **JavaScript** executes offline inside a dedicated browser **Web Worker sandbox** (`src/workers/codeSandbox.worker.ts`) with a `2.0s` timeout (`worker.terminate()`) so infinite loops never freeze the tab.
  - **Python, C++, and Java** execute through the serverless judge endpoint (`api/execute.ts`), generating a single typed driver harness per submission and calling **Judge0** (`JUDGE0_API_KEY` or public `ce.judge0.com`) with automatic **Piston** fallback.
- **Gemini 4 AI Tutor (`api/tutor.ts`):**
  - Sends the active problem, `"why this pattern"`, the user's code, language, and latest failing test case to `@google/genai` (`gemini-4-hydrogen`) for pattern-nudging hints without spoiling the solution when `GEMINI_API_KEY` is configured on Vercel; falls back transparently to `RULE-BASED` hints otherwise.
- **Supabase Auth, Cloud Progress & Real Leaderboard (`supabase/migrations/20261217000000_init_patternforge.sql`):**
  - Email/Password + GitHub OAuth sign-in, synced `profiles`, `user_progress`, `user_code`, `submissions`, and `friendships` (`This week`, `All time`, and add-friend-by-`@handle` on `Friends`) when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured; falls back cleanly to `localStorage` + `SIMULATED DEMO` badge when running unconfigured.

---

## Architecture

```text
patternforge/
├── api/
│   ├── tutor.ts                      # Vercel Serverless Function: @google/genai (gemini-4-hydrogen) tutor
│   └── execute.ts                    # Vercel Serverless Function: Judge0 / Piston multi-language runner
├── supabase/
│   └── migrations/
│       └── 20261217000000_init_patternforge.sql # Profiles, progress, code, submissions, friendships + RLS
├── index.html                        # SEO metadata, Open Graph/Twitter cards, <noscript> fallback
├── public/
│   ├── favicon.svg
│   └── og-preview.png                # 1200×630 link-preview image
├── src/
│   ├── App.tsx                       # Auth hydration, local/cloud state sync, tutor & language routing
│   ├── types.ts                      # Multi-language types, ParamType/ReturnType, hidden TestCase, UserProfile
│   ├── lib/
│   │   └── supabase.ts               # Guarded Supabase client + typed cloud sync/leaderboard helpers
│   ├── data/
│   │   ├── patternForgeData.ts       # Exports all 10 patterns, 151 problems, visuals, and demo fallback
│   │   └── problems/                 # foundation, pointerWindowSearch, linearTreeProblems, graphDpProblems
│   ├── components/
│   │   ├── AuthModal.tsx             # Email/Password + GitHub OAuth + setup notice dialog
│   │   ├── Navbar.tsx                # Navigation, streak/XP popover, Sign in / account handle pill
│   │   └── PatternVisualizer.tsx     # Interactive L/R/pointer stepper for pattern guides
│   ├── views/
│   │   ├── PatternMapView.tsx        # Hero card, 10-day streak ring, SVG dependency graph, AI tutor
│   │   ├── PatternPageView.tsx       # Pattern progress, filters, guide + visual, problem checklist
│   │   ├── PracticeView.tsx          # Searchable (/), sortable filter catalog across all 151 problems
│   │   ├── ProblemEditorView.tsx     # JS/Py/C++/Java switcher, "Why this pattern?", hidden suite, AI tutor nudge
│   │   └── LeaderboardView.tsx       # Cloud / demo podium + This week / All time / Friends (+ @handle)
│   ├── utils/
│   │   ├── codeEvaluator.ts          # JS suite/custom evaluator + structural comparators
│   │   ├── codeRunner.ts             # Web Worker orchestrator with 2.0s timeout + termination guard
│   │   ├── languageTemplates.ts      # Typed starter templates & signature resolver (JS/Py/C++/Java)
│   │   └── judgeHarness.ts           # Python/C++/Java single-shot test driver generator & stdout parser
│   └── workers/
│       └── codeSandbox.worker.ts     # Isolated Worker thread running codeEvaluator
└── tests/
    └── codeRunner.test.ts            # Node test suite verifying 151 problems, drivers, Worker timeout
```

---

## Environment Variables (Vercel / `.env.local`)

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | Supabase project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Supabase anon / publishable key |
| `GEMINI_API_KEY` | Serverless (`api/tutor.ts`) | Google Gemini API key for `gemini-4-hydrogen` tutor hints |
| `JUDGE0_API_KEY` *(optional)* | Serverless (`api/execute.ts`) | RapidAPI Judge0 key (falls back to Judge0 CE / Piston if unset) |

---

## Local Development & Tests

```bash
npm install
npm test        # Verifies all 151 problems, hidden cases, multi-lang drivers, & Worker timeout
npm run dev     # Starts Vite dev server at http://localhost:5173
npm run build   # Typechecks (tsc -b) and builds dist/ + worker bundle
```
