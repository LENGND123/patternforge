# PatternForge – DSA Pattern Trainer

[![License: MIT](https://img.shields.io/badge/License-MIT-00F0FF.svg)](LICENSE)

**Pattern pehchano, phir solve karo.** — **10 patterns, 151 runnable problems** across **JavaScript, Python, C++, and Java**, blinded pattern recognition quizzes, spaced repetition, placement tracks, Gemini 4 AI Tutor, and Supabase Auth + Leaderboard.

![PatternForge Demo](docs/demo.gif)

**Live App:** https://patternforge-gilt.vercel.app  
**Repository:** https://github.com/LENGND123/patternforge  
**Engineering Writeup:** [How I Built a Safe Browser Code Runner (2s Loop Guard + Multi-Lang Judge)](docs/blog-browser-code-runner.md)  
**Launch Drafts:** [LinkedIn, r/developersIndia & College Share Templates](docs/launch-posts.md)  
**Contribute:** [CONTRIBUTING.md](CONTRIBUTING.md) · [Good First Issues](https://github.com/LENGND123/patternforge/labels/good%20first%20issue)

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

- **Pattern Recognition Training ("Pattern Pehchano" Gate & 8-Q Drill):**
  - Before opening an unsolved problem, PatternForge asks you *"Which pattern fits this problem best?"* with pattern tags hidden (`Skip` toggle available), tracking live **Recognition Accuracy %**, awarding `+15 Recognition XP`, and offering an 8-problem **Pattern Drill** mode (`src/components/PatternRecognitionGate.tsx`).
- **Spaced Repetition (`src/utils/spacedRepetition.ts`):**
  - Resurfaces struggled problems and missed pattern checks via an SM-2 scheduler (`Again · 10m`, `Hard · 1d`, `Good · 4d`, `Easy · 8d`), automatically queueing failed runs (`>= 2`), missed pattern guesses, and revealed solutions under **Due for Review**.
- **Company & Placement Tracks (`src/data/placementTracks.ts`):**
  - Curated placement tracks in `Practice`: **TCS / Infosys / Wipro NQT Track**, **Product Company Track (Flipkart / Amazon / Razorpay / Swiggy)**, **Google / Meta / Uber Senior Bar**, and **30-Day Placement Core 30**.
- **EN / HINGLISH Global Toggle (`src/utils/hinglish.ts`):**
  - Instant `HINGLISH` / `EN` switcher across headers, pattern guides, all 151 `"Why this pattern?"` explanations, hints, recognition feedback, and Gemini 4 AI Tutor prompts (`api/tutor.ts`).
- **151 Problems Across 10 Patterns (`Arrays`, `Hashing`, `Two Pointers`, `Sliding Window`, `Binary Search`, `Linked List`, `Stack`, `Trees`, `Graphs`, `Dynamic Programming`):**
  - Every problem includes visible sample cases (`Run`), **hidden test cases** evaluated strictly on `Submit`, and a collapsible **"Why this pattern?"** explanation.
- **Multi-Language Execution (`JavaScript`, `Python`, `C++`, `Java`):**
  - **JavaScript (Quick Run):** Executes offline inside a locked-down browser **Web Worker sandbox** (`src/workers/codeSandbox.worker.ts`) with network/storage APIs (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `indexedDB`, `caches`) disabled via `Object.defineProperty` and a hard `2.0s` `worker.terminate()` timeout so infinite loops cannot freeze the tab.
  - **Leaderboard Submit (`JS`, `Python`, `C++`, `Java`):** Routes through `api/execute.ts` to evaluate visible + server-only hidden cases (`server/hiddenCases.json`), cache results by SHA-256 hash (`600s` TTL), and call `SECURITY DEFINER` `public.record_submission()` in Postgres.
- **Gemini 4 AI Tutor (`api/tutor.ts`):**
  - Sends the active problem, `"why this pattern"`, the user's code, language, and latest failing test case to `@google/genai` (`gemini-4-hydrogen`) for pattern-nudging hints without spoiling the solution when `GEMINI_API_KEY` is configured on Vercel; falls back transparently to `RULE-BASED` hints otherwise.
- **Supabase Auth, Cloud Progress & Real Leaderboard (`supabase/migrations/20261217000000_init_patternforge.sql`):**
  - Email/Password + GitHub OAuth sign-in, synced `profiles`, `user_progress`, `user_code`, `submissions`, and `friendships` (`This week`, `All time`, and add-friend-by-`@handle` on `Friends`) when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured; falls back cleanly to `localStorage` + `SIMULATED DEMO` badge when running unconfigured.

---

## Architecture

```text
patternforge/
├── api/
│   ├── tutor.ts                      # Vercel Serverless Function: Gemini 4 tutor (low thinking, 400 tokens)
│   ├── execute.ts                    # Vercel Serverless Function: Judge0/Piston runner, cache & RPC awards
│   ├── _guard.mjs                    # POST-only, Origin allowlist, Upstash Redis rate limit, cache, Supabase RPC
│   ├── _judge.mjs                    # JS/Python/C++/Java single-shot test driver generator & stdout parser
│   └── judge-catalog.json            # Generated visible + hidden catalog loaded server-side only
├── server/
│   └── hiddenCases.json              # Server-only hidden test cases (excluded from client Vite bundle)
├── supabase/
│   └── migrations/
│       ├── 20261217000000_init_patternforge.sql
│       └── 20261217010000_harden_leaderboard_integrity.sql
├── index.html                        # SEO metadata, Open Graph/Twitter cards, <noscript> fallback
├── public/
│   ├── favicon.svg
│   └── og-preview.png                # 1200×630 link-preview image
├── src/
│   ├── App.tsx                       # Auth hydration, local/cloud state sync, tutor & quiz routing
│   ├── types.ts                      # Multi-language types, ParamType/ReturnType, hidden counts, UserProfile
│   ├── lib/
│   │   └── supabase.ts               # Guarded Supabase client + auth/leaderboard/draft helpers
│   ├── data/
│   │   ├── patternForgeData.ts       # Exports all 10 patterns, 151 problems, visuals, and demo fallback
│   │   ├── placementTracks.ts        # TCS/Infosys/Wipro NQT, Product, FAANG, and 30-Day Core tracks
│   │   └── problems/                 # foundation, pointerWindowSearch, linearTreeProblems, graphDpProblems
│   ├── components/
│   │   ├── AuthModal.tsx             # Email/Password + GitHub OAuth + setup notice dialog
│   │   ├── Navbar.tsx                # Navigation, EN/HINGLISH toggle, streak/XP popover, Sign in
│   │   ├── PatternRecognitionGate.tsx # Blinded "Which pattern?" gate, 8-Q Drill, accuracy %
│   │   └── PatternVisualizer.tsx     # Interactive L/R/pointer stepper for pattern guides
│   ├── views/
│   │   ├── PatternMapView.tsx        # Hero card, 10-day streak ring, SVG dependency graph, AI tutor
│   │   ├── PatternPageView.tsx       # Pattern progress, filters, guide + visual, problem checklist
│   │   ├── PracticeView.tsx          # Placement tracks, Due Review queue, 151-problem filter catalog
│   │   ├── ProblemEditorView.tsx     # JS/Py/C++/Java switcher, "Why this pattern?", hidden suite, SM-2 rating
│   │   └── LeaderboardView.tsx       # Cloud / demo podium + This week / All time / Friends (+ @handle)
│   ├── utils/
│   │   ├── analytics.ts              # Lightweight PostHog & Plausible drop-off funnel tracker
│   │   ├── codeEvaluator.ts          # JS suite/custom evaluator + structural comparators
│   │   ├── codeRunner.ts             # Web Worker orchestrator with 2.0s timeout + termination guard
│   │   ├── hinglish.ts               # Bilingual EN / HINGLISH localization & pattern insight helper
│   │   ├── languageTemplates.ts      # Typed starter templates & signature resolver (JS/Py/C++/Java)
│   │   ├── patternRecognition.ts     # Confusable-neighbor quiz options & accuracy stats tracker
│   │   └── spacedRepetition.ts       # Struggle-aware SM-2 review scheduler
│   └── workers/
│       └── codeSandbox.worker.ts     # Network-locked isolated Worker thread running codeEvaluator
└── tests/
    └── codeRunner.test.ts            # Node test suite verifying 151 problems, hidden cases, guard & Worker timeout
```

---

## Environment Variables (Vercel / `.env.local`)

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | Supabase project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Supabase anon / publishable key |
| `VITE_POSTHOG_KEY` *(optional)* | Frontend | PostHog project API key for funnel & drop-off analytics |
| `VITE_POSTHOG_HOST` *(optional)* | Frontend | PostHog ingest host (defaults to `https://us.i.posthog.com`) |
| `VITE_PLAUSIBLE_DOMAIN` *(optional)* | Frontend | Plausible site domain for privacy-first custom events |
| `GEMINI_API_KEY` | Serverless (`api/tutor.ts`) | Google Gemini API key for tutor hints (`thinking_level: low`, 400 max tokens) |
| `GEMINI_MODEL` *(optional)* | Serverless (`api/tutor.ts`) | Override Gemini model ID without redeploying (defaults to `gemini-4-hydrogen`) |
| `TUTOR_REQUIRE_AUTH` *(optional)* | Serverless (`api/tutor.ts`) | Set `true` to require verified Supabase login (`Authorization: Bearer`) for AI tutor |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Serverless (`api/*.ts`) | Upstash Redis credentials for distributed `20 req/min` sliding-window rate limiting |
| `ALLOWED_ORIGINS` *(optional)* | Serverless (`api/*.ts`) | Comma-separated extra allowed origins (auto-allows `https://patternforge-gilt.vercel.app` & Vercel host) |
| `JUDGE0_API_KEY` *(recommended)* | Serverless (`api/execute.ts`) | RapidAPI Judge0 key for reliable multi-language judging + 10m result caching |
| `SUPABASE_SERVICE_ROLE_KEY` | Serverless (`api/execute.ts`) | Calls `SECURITY DEFINER` `public.record_submission()` RPC after server verification |

See [`.env.example`](.env.example).

---

## Open Source & Community

- Licensed under the [MIT License](LICENSE).
- Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and open [`good first issue`](https://github.com/LENGND123/patternforge/labels/good%20first%20issue) tasks.

---

## Local Development & Tests

```bash
npm install
npm test        # Verifies all 151 problems, hidden cases, multi-lang drivers, & Worker timeout
npm run dev     # Starts Vite dev server at http://localhost:5173
npm run build   # Typechecks (tsc -b) and builds dist/ + worker bundle
```
