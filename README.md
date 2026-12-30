# FitToli

> **Every rep moves you forward.**

FitToli is a beginner-first social fitness web app (PWA) connecting structured weekly workouts, small friend-group accountability (**Toli Trail**), and visible personal progress — with **no login screen** and **no marketing landing page** blocking entry.

## Architecture & Data Flow
```text
Browser (React 19 + TypeScript strict + Tailwind + PWA sw.js)
  ├─ src/data/exercises.json      Static curated catalogue (31 exercises, free-exercise-db)
  ├─ src/lib/rules.ts             Deterministic weekly plan & swap engine (works offline)
  ├─ src/lib/progression.ts       Optional SRS 9.2 progression suggestions
  ├─ src/lib/progressStats.ts     Injectable-clock stats, PRs, streak, recaps, welcome-back
  ├─ src/lib/rewards.ts           Idempotent points ledger (planned sets, consistency, comeback, cheer)
  ├─ src/lib/storage.ts           Local persistence + idempotent sync queue (localStorage)
  ├─ src/lib/demoMode.ts          Guided "Try the demo" mode & clean "Start for real" reset
  │
  ├──▶ Supabase (anonymous auth, Postgres, RLS on all 10 tables, Realtime)
  └──▶ /api/plan (Vercel serverless) ─▶ Gemini API (server-side key only)
                                      └─▶ Strict validation ─▶ Rules fallback ("Standard plan")
```

## Features Implemented
- **Identity & Data (`FR-001`–`FR-006`, SRS 8):** Silent anonymous auth, nickname & avatar colour, 18+ confirmation (no DOB), safety notice, `Reset my data`, clearly labelled Demo Toli, RLS schema + SQL isolation tests.
- **Onboarding & Plan (`FR-010`–`FR-036`, `FR-025`):** 4-step setup (< 60s), 31 curated exercises including walking & mobility, swap by movement pattern, edit sets (`1–4`) & reps (`1–20`), explicit accept.
- **Today, Session & Progression (`FR-040`–`FR-054`, SRS 9.2):** Readiness check-in (**Ready / Normal / Tired**), reduced-set & 10-min options, one-exercise-per-screen logging with double-tap lock, rest timer, optional **Pain?** safety sheet, early finish, refresh durability, effort rating (**Easy / OK / Hard**), optional progression suggestions.
- **Toli & Toli Trail (`FR-060`–`FR-076`):** Winding SVG Trail with checkpoints, member footprints, reduced-motion-safe marker animation, create/join by invite link (`/toli/join/:code`), max 5 active members server-side, weekly % of own plan, cheers (1/session), opt-in nudges (off by default, max 1/day), `Past member` step retention on leave/reset, Realtime + polling fallback.
- **Portfolio & Comeback (`FR-080`–`FR-084`, `FR-090`–`FR-095`):** Real-log portfolio stats, optional hideable planned-day streak, weekly/monthly recaps, consistency & progression charts, PRs with reasons, badges with earning rules, journey timeline, 4+ day welcome-back banner, reschedule to next open day without doubling volume.
- **AI Plan Endpoint (`FR-037`, `FR-038`, `FR-130`–`FR-136`, SRS 7.7):** `POST /api/plan` with `GEMINI_API_KEY` + `GEMINI_MODEL` (`gemini-2.5-flash-lite` default), no personal IDs sent, prompt-injection guard, 8s timeout, rate limit, strict schema/ID/duration/safety validation, deterministic `Standard plan` fallback, explicit **Accept / Reject** preview.
- **Sharing, Discovery & Rewards (`FR-024`, `FR-085`, `FR-087`, `FR-101`, `FR-102`, `FR-110`–`FR-111`, `FR-120`–`FR-125`):** Canvas PNG Share Card (Square & Story, zero body data), editable Journey Post draft, dismissible `"Try this today"`, weekly challenge, deduplicated points & Rewards screen (`"Sample offer - no real partner"`), opt-in P2 **Discover & Trendsetters** preview (off by default, two-way block, sample data only).
- **Guided Demo & PWA:** `"Try the demo"` button on `/welcome` loads cohesive sample data with a top guide strip (**Plan / Today / Trail / Me / Rewards**) and one-tap **Start for real** clear/exit. Offline shell service worker (`public/sw.js`), install hint, and daily Supabase keep-alive cron (`api/keepalive.ts` via `vercel.json`).

## Scripts
```bash
npm install        # Install dependencies
npm run dev        # Local dev server
npm run type-check # Strict TypeScript checks
npm run lint       # ESLint
npm test           # 32 unit & security tests
npm run build      # Type-check and build production bundle to dist/
npm run preview    # Preview production build
```

## Environment Variables
Copy `.env.example` to `.env.local` for local dev (never commit `.env.local`):
- `VITE_SUPABASE_URL` — Supabase project URL (public)
- `VITE_SUPABASE_ANON_KEY` — Supabase anon key (public, protected by RLS)
- `GEMINI_API_KEY` — **Server-only** key for `/api/plan` (never prefixed with `VITE_`)
- `GEMINI_MODEL` — Optional model override (default `gemini-2.5-flash-lite`)

## Submission Docs
- [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) — 3-minute demo script
- [docs/ONE_PAGE_NOTE.md](docs/ONE_PAGE_NOTE.md) — One-page note outline (fill in blanks)
- [docs/AI_NOTES_LOG.md](docs/AI_NOTES_LOG.md) — AI notes log (fill in blanks)
- [supabase/README.md](supabase/README.md) — Database setup & plain-words RLS guide

## Credits & Safety
- Exercise selection and naming adapted from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense / public domain); see [src/data/ATTRIBUTIONS.md](src/data/ATTRIBUTIONS.md).
- Self-hosted movement-pattern SVG illustrations created for FitToli (`public/exercises/`).
- FitToli provides general fitness information only and is **not** medical advice. Stop if something hurts and ask a qualified professional.
