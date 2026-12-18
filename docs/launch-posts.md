# PatternForge Launch Drafts (LinkedIn, r/developersIndia & College Groups)

### 1-Click Share Links
- [Open LinkedIn Share Dialog](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fpatternforge-gilt.vercel.app)
- [Open r/developersIndia Submit](https://www.reddit.com/r/developersIndia/submit?title=I%20built%20PatternForge%3A%20an%20open-source%20DSA%20trainer%20with%20a%20%22Guess%20the%20Pattern%22%20gate%2C%20Web%20Worker%20sandbox%2C%20and%20EN%2FHinglish%20toggle)
- [Open WhatsApp Group Share](https://wa.me/?text=Hey%20everyone!%20Sharing%20PatternForge%20%E2%80%94%20a%20free%20open-source%20DSA%20pattern%20trainer%20with%20151%20problems%20(JS%2FPython%2FC%2B%2B%2FJava)%2C%20TCS%2FProduct%20tracks%2C%20and%20EN%2FHinglish%20toggle%3A%20https%3A%2F%2Fpatternforge-gilt.vercel.app)

---

## 1. LinkedIn Post + Carousel/Blog Hook

Most DSA platforms throw you into a code editor with a tag saying "Sliding Window" already visible. In real interviews, nobody whispers the pattern name first.

That's why I built **PatternForge** — an open-source, pattern-first DSA platform:

- **Pattern Pehchano Gate:** Before the editor opens, identify *which pattern* fits the problem (tags hidden!) and track your **Recognition Accuracy %**.
- **EN / HINGLISH Toggle:** Switch explanations, 2-min pointer visualizers, hints, and Gemini AI nudges between crisp English and Hinglish.
- **151 Problems Across 10 Patterns:** Complete with hidden test suites and *"Why this pattern?"* explanations.
- **TCS/Infosys/Wipro NQT & Product Company Tracks:** Focused prep lists for Flipkart, Razorpay, Amazon, and campus rounds.
- **Safe Multi-Language Runner:** In-browser **Web Worker sandbox with a 2.0s infinite-loop kill switch** for JavaScript, plus single-shot **Python / C++ / Java** judging on serverless.
- **Spaced Repetition:** Failed runs and missed pattern checks resurface automatically when due.

I also wrote up a quick engineering breakdown on how I prevented `while (true) {}` from freezing the browser tab and cut multi-language judge API calls down to 1 request per Submit (`docs/blog-browser-code-runner.md` in the repo).

Try it live (no signup required to test): https://patternforge-gilt.vercel.app  
Open source (MIT) — PRs & `good first issue` contributions welcome: https://github.com/LENGND123/patternforge

What pattern trips you up most under interview pressure?

#DSA #SoftwareEngineering #Placements #OpenSource #WebDev

---

## 2. r/developersIndia Post (Technical & Feedback-Oriented)

**Title:** I built PatternForge: an open-source DSA practice app with a "Guess the Pattern" gate before coding, Web Worker infinite-loop protection, and an EN/Hinglish toggle

Hey r/developersIndia,

While prepping with friends for campus and lateral switches, I noticed a consistent gap: almost everyone could code Two Sum once someone told them "use a HashMap", **but froze when an unseen OA problem didn't come with a topic tag.**

So I built **PatternForge** (`Pattern pehchano, phir solve karo`):
- **Live demo:** https://patternforge-gilt.vercel.app
- **GitHub (MIT):** https://github.com/LENGND123/patternforge

### What makes it different:
1. **Pattern Recognition Gate + 8-Question Blitz Drill:** Before opening an unsolved problem, it hides all pattern tags and asks *"Which pattern fits?"*, calculates your **Recognition Accuracy %**, and queues misses into **Spaced Repetition (SM-2)**.
2. **Placement-Specific Tracks:** Dedicated curated tracks for **TCS / Infosys / Wipro NQT**, **Flipkart / Razorpay / Amazon / Swiggy**, and **Google / Meta / Uber**.
3. **Global EN / HINGLISH Toggle:** Switches pattern guides, `"Why this pattern?"` cards, hints, and the Gemini tutor between English and conversational Hinglish.
4. **JavaScript Web Worker Sandbox + Python/C++/Java Judge:** JS executes inside an isolated Web Worker with a hard `2.0s` `worker.terminate()` cap so `while (true) {}` won't crash your tab; C++/Java/Python generate a typed single-shot test driver on `/api/execute` (Judge0 CE / Piston) with hidden test cases checked on Submit.

### Honest trade-offs / looking for feedback:
- Built `151` problems across 10 core patterns so far (every problem tested in CI + Node test runner).
- If `GEMINI_API_KEY` / Supabase keys aren't connected locally, it falls back cleanly to rule-based hints + localStorage so anyone can practice offline/no-login — let me know if any C++/Java driver edge cases break!

Would genuinely appreciate feedback from folks currently preparing for NQT / product rounds: **where did you drop off or get stuck?**

---

## 3. College / WhatsApp Placement Group Message (Short & Punchy)

Hey everyone! Sharing a free open-source DSA tool I built for placements — **PatternForge** 🚀

Instead of blindly grinding random questions, it trains **pattern recognition first**:
- ✅ **151 problems** across 10 core patterns (**JavaScript, Python, C++, Java**) with hidden test cases
- 🎯 **"Guess the Pattern" check** before coding + **8-Q Recognition Drill**
- 🏢 Ready tracks for **TCS / Infosys / Wipro NQT** and **Product Companies (Amazon / Flipkart / Razorpay)**
- 🇮🇳 **EN / Hinglish toggle** + interactive 2-min pointer visuals + spaced repetition for weak problems

Live (no login needed to practice): https://patternforge-gilt.vercel.app  
GitHub repo: https://github.com/LENGND123/patternforge

Try 1 track or the Pattern Drill and let me know what you'd want added next!

---

## 4. Resume Bullet & README Traction Slot (Update After Week 1 Analytics)

Once PostHog / Plausible tracks your first real users from LinkedIn, `r/developersIndia`, and college groups, replace `[X]` with the verified number:

> **PatternForge – DSA Pattern Trainer** | *React, TypeScript, Web Workers, Judge0, Supabase, Gemini 4* ([Live](https://patternforge-gilt.vercel.app) · [GitHub](https://github.com/LENGND123/patternforge))
> - Built an interactive DSA pattern trainer across 151 problems and 4 languages (`JS`/`Python`/`C++`/`Java`), adopted by **[X]+ learners** with blinded pre-editor pattern quizzes and SM-2 spaced repetition.
> - Sandboxed untrusted JS execution inside a network-locked Web Worker (`fetch`/`XHR`/`WebSocket` disabled, `2.0s` `worker.terminate()` infinite-loop guard) and hardened `/api/execute` + Supabase leaderboard integrity via Upstash Redis rate limiting, SHA-256 caching, server-only hidden test cases, and `SECURITY DEFINER` RPC XP awards.

