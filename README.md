# FitToli

> **Every rep moves you forward.**

FitToli is a beginner-first social fitness web app (PWA) connecting structured weekly workouts, small friend-group accountability (**Toli Trail**), and visible personal progress.

## Implemented So Far
- **Foundation & Design System:** Exact dark + lime tokens (`#050706`, `#101A10`, `#0E1410`–`#151F16`, `#B7FF00`, `#F4F7F2`, `#A4AEA5`), Gilroy / Manrope typography, reusable `src/ui/` components, centred phone frame on desktop, and `/styleguide`.
- **Anonymous Identity & Data Layer (`FR-001`–`FR-006`, SRS Section 8):** [supabase/schema.sql](supabase/schema.sql) (10 tables, RLS on every table, hashed invite codes, 5-member cap, server-only `trail_events`), [supabase/tests/rls_tests.sql](supabase/tests/rls_tests.sql), offline `localStorage` sync queue with idempotent retries, Welcome screen (nickname, avatar colour, 18+ confirmation, safety notice), and `Reset my data`.
- **Onboarding & Rules-Based Plan (`FR-010`–`FR-036`, `FR-025`):** 4-step onboarding (< 60s), 31 curated exercises in [src/data/exercises.json](src/data/exercises.json) (including walking & mobility, credited to `free-exercise-db` in [ATTRIBUTIONS.md](src/data/ATTRIBUTIONS.md)), pure deterministic `src/lib/rules.ts`, plan preview with swap by movement pattern, sets/reps edit (`1–4` sets, `1–20` reps), and explicit accept.
- **Today, Workout Session & Progression (`FR-040`–`FR-054`, SRS 9.2):** Readiness check-in (**Ready / Normal / Tired**), reduced-set & 10-min versions, one-exercise-per-screen logging with double-tap protection, rest timer, optional **Pain?** safety sheet, early finish, refresh persistence, effort rating (**Easy / OK / Hard**), and optional progression suggestions.
- **Toli & Toli Trail (`FR-060`–`FR-076`):** Create / join by invite link (`/toli/join/:code`) / skip / leave (preserving past steps as `Past member`), winding SVG Trail with checkpoints & member footprints, reduced-motion-safe marker animation, weekly % of own plan, cheers (1/session), opt-in nudges (off by default, max 1/day), clearly labelled **Demo Toli (Sample)**, and Supabase Realtime with polling/refetch fallback.

## Tech Stack
- **Frontend:** React 19, Vite 6, TypeScript (`strict`), Tailwind CSS 3, React Router 7, Lucide icons
- **Backend & Auth:** Supabase (`@supabase/supabase-js`, anonymous auth, Postgres, RLS, Realtime)
- **PWA:** Web app manifest (`public/manifest.webmanifest`) and SVG app icon
- **Hosting:** Vercel (`vercel.json` included)

## Project Structure
```text
src/
  features/
    me/            # Identity & Reset my data (FR-005)
    onboarding/    # Welcome & 4-step setup (FR-001–FR-015)
    plan/          # Draft preview, swap, edit, accept (FR-030–FR-036)
    session/       # Active workout & summary (FR-041–FR-054)
    styleguide/    # /styleguide component & token showcase
    today/         # Next session, weekly target, readiness (FR-040)
    toli/          # Winding Trail, cheers, nudges, demo Toli (FR-060–FR-076)
  ui/              # Design system components
  lib/             # Rules engine, progression, sync queue, Supabase & Toli services
  data/            # exercises.json, demoSquad.ts, ATTRIBUTIONS.md
api/               # Planned server-only AI endpoint (/api/plan)
supabase/          # schema.sql, tests/rls_tests.sql, security guide
docs/              # SRS v2.0, research notes, and build plan
```

## Scripts
```bash
npm install        # Install dependencies
npm run dev        # Start local dev server
npm run type-check # Run TypeScript strict checks
npm run lint       # Run ESLint
npm test           # Run unit tests (rules & progression)
npm run build      # Type-check and build production bundle to dist/
npm run preview    # Preview production build locally
```

## Environment Variables
Copy `.env.example` to `.env.local` for live Supabase sync:
```bash
cp .env.example .env.local
```
Never commit `.env.local` or expose server-side AI keys with a `VITE_` prefix. Without `.env.local`, the app runs cleanly in local-only mode.

## Deploy to Vercel
1. Push this repo to GitHub (`https://github.com/byteninja01/Fit-Toli-`).
2. In [Vercel](https://vercel.com), click **Add New → Project** and import `Fit-Toli-`.
3. Settings are auto-detected from `vercel.json` (`Vite`, `npm run build`, `dist`).
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables when ready for live two-browser sync.
5. Click **Deploy**.

## Safety & Privacy
FitToli provides general fitness information only and is not medical advice. Stop if something hurts and ask a qualified professional. No real names, emails, dates of birth, or body measurements are collected. All sample/demo data is clearly labelled.
