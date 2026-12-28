# Features, Stack and Build Plan

## 1. Decide these before writing code

| # | Decision | Options | Your choice and why |
|---|---|---|---|
| 1 | Concept | Squad Trail / Relay / Percent league | |
| 2 | Who | Gym beginners only / gym and home beginners | |
| 3 | Competition | Co-op only / co-op plus weekly % | |
| 4 | Stack | A / B / C below | |
| 5 | AI job | First plan / adjust week / both | |

Your answers become the one-page note.

## 2. Feature list

| Feature | Priority | Done when |
|---|---|---|
| Silent anonymous start | P0 | No login screen |
| 4-question onboarding | P0 | Under 60 s |
| Plan from catalogue (rules) | P0 | Works with no AI |
| Swap and edit exercise | P0 | Persists |
| One-tap session logging, prefilled | P0 | Survives refresh |
| Readiness check and 10-minute version | P0 | Changes the session |
| Squad invite and join | P0 | Works across two browsers |
| Squad Trail and cheers | P0 | Updates from real sets |
| Labelled demo squad | P0 | Solo evaluator sees it |
| Weekly target and welcome-back | P0 | No streak loss |
| Personal bests and Me screen | P0 | From real logs |
| AI plan / adjust | P1 | Validated, with fallback |
| Share card | P1 | Downloads a PNG |
| Effort tap and progression | P1 | Next session changes |
| Rewards, matching, camera, meals | P2 | Mention in note only |

**Cut order if you run late:** share card, progression, AI adjust, cheers. Keep two-browser squad and the logging loop.

## 3. Stack options

| | A: Vite React + Supabase + 1 serverless function | B: Next.js + Supabase | C: React + FastAPI + Postgres |
|---|---|---|---|
| Fits what you know | React | React, some new conventions | React and FastAPI |
| Code to write | Least | Little | Most (auth, access rules, API) |
| Explaining live | Easy, but learn row-level security | Server/client split to explain | Most familiar backend |
| Hosting | One frontend host | One host | Two services |

**My recommendation is A**, with TypeScript, Tailwind, a web app manifest (PWA), and Vercel for hosting. Pick C if you cannot explain database access rules by tomorrow evening; you may be asked to change code live.

**A native app later:** the database and API carry over with any option. The screens carry over only if you wrap the web app (for example with Capacitor). Expo/React Native would mean rewriting the UI. The guide says no APK is needed, so build the web app.

### Services to watch

- **Supabase free:** anonymous sign-ins included, but projects pause after a week of inactivity ([pricing](https://supabase.com/pricing)). Reviewers may open your link later, so schedule a small daily database query and keep the offline fallback.
- **AI:** Gemini has a free tier with no card. One developer measured about 15 requests/minute on Flash-Lite in October 2026 ([test](https://dev.to/cynora/gemini-api-free-tier-429-per-minute-vs-per-day-limits-measured-on-four-models-mpc)). Limits change, so check AI Studio. Free-tier prompts may be used by Google, so send no personal data.
- **Exercises:** [free-exercise-db](https://github.com/yuhonas/free-exercise-db), Unlicense (public domain), with images. Hand-pick about 30, rewrite hard instructions, self-host the images, credit it.

## 4. Architecture

```
Browser (React PWA)
  |- static exercises.json
  |- rules engine (plan, progression)  <- works offline
  |- localStorage (in-progress session)
  |---> Supabase (anonymous auth, Postgres, row-level security)
  |---> /api/plan (serverless) ---> LLM ---> schema validation
```

```
src/
  features/onboarding/  plan/  session/  squad/  me/
  lib/rules.ts  supabase.ts  storage.ts
  data/exercises.json
  ui/            (theme tokens, Button, Card, BottomBar)
api/plan.ts
supabase/schema.sql
```

## 5. Build order

**Today, 28 Dec (think and set up)**
1. Interviews, then fill section 1.
2. Sketch Today, Session and Squad on paper.
3. Deploy an empty themed shell, so hosting problems show early.
4. Create tables and access rules; test two browsers with dummy rows.

**29 Dec (build)**
1. Onboarding and rules-based plan.
2. Session logging.
3. Squad join and trail.
4. Return mechanics and Me screen.
5. AI endpoint.
6. **Stop adding features.** Run the SRS acceptance test. Draft note and record video.

**30 Dec (submit)**
Fix bugs only, test links in a private window and on a real phone, ZIP the source, upload, email well before 11:59 PM IST.

After each step, ask your coding agent to explain the diff, then change one thing by hand. That is your rehearsal for the live round.

## 6. Demo video (3 minutes)

Problem (20 s), join by link (20 s), questions and plan (30 s), one-tap session (40 s), trail moving in a second browser (30 s), missed-days return (20 s), AI adjust and close (20 s).

## 7. One-page note skeleton (write in your own words)

User / what interviews said / the problem you chose / the one idea / three decisions and what you rejected / what AI does / limits / next steps.

## 8. AI notes log (fill as you go)

| Tool | Prompt or task | What it gave | What you checked, changed or rejected |
|---|---|---|---|
| ChatGPT | Expand my idea | Feature roadmap with five areas | |
| Claude | Research, SRS, plan | These three files | |

## 9. Submission

Drive folder named with your full name, "Anyone with the link: Viewer". Include app link, GitHub link, ZIP with README, video, note, AI notes.
To: discovertalent.team@gmail.com
Subject: AI Product Intern Round 2 – [your full name]
