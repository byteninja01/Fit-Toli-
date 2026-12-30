# FitToli

> **Every rep moves you forward.** A beginner-first, zero-guilt social fitness PWA that turns workouts, Sunday coffee runs, badminton/cricket games, and friend-group accountability into a fun identity you actually want to come back to — with **no login wall**, **no body-shaming metrics**, and **no cringe streak guilt**.

![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=101800)
![Tests](https://img.shields.io/badge/Tests-32%20Passing-B7FF00?labelColor=0E1410)
![PWA](https://img.shields.io/badge/PWA-Offline%20Ready-B7FF00?labelColor=0E1410)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

[Live Demo](https://fit-toli.vercel.app/) | [SRS & Docs](docs/SRS.md) | [Report an Issue](https://github.com/byteninja01/Fit-Toli-/issues)

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Our Solution](#our-solution)
- [Key Features & Why People Love Them](#key-features--why-people-love-them)
- [Demo and Screenshots](#demo-and-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Testing and Evaluation](#testing-and-evaluation)
- [Results](#results)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Contact](#contact)

---

## Overview

**FitToli** (*Toli* = crew / squad) is a mobile-first social fitness web app built for **adults (18+)** who are starting out, restarting, or juggling real life alongside movement — whether that's the gym, a morning run, weekend badminton, box cricket, or a 10-minute reset on a tired day.

Unlike bloated workout spreadsheets or toxic hustle-culture trackers, FitToli opens straight into an anonymous identity setup (**under 60 seconds** to your first weekly plan) and keeps the experience light, social, and deeply rewarding.

- **Who it's for:** Beginners, returning exercisers, casual athletes, Gen Z friend groups, and anyone who treats fitness as a *lifestyle*, not a punishment.
- **Primary use case:** Pick a weekly rhythm, log workouts or sports in seconds, move a shared **Toli Trail** with up to 4 friends, join community runs, collect certificates, and flex your **Monthly / Yearly Wrapped**.
- **Current status:** Active prototype / MVP baseline (P0 & P1 implemented; P2 discovery, community events, and partner perks clearly labelled as sample previews).

---

## Problem Statement

Most fitness apps quietly push everyday people away:

1. **Decision paralysis & friction:** New users hit signup walls, paywalls, and 40-question forms before seeing a single workout.
2. **All-or-nothing guilt:** One busy week breaks a 30-day streak, triggering shame notifications that make people quit altogether.
3. **Gym-only tunnel vision:** Millions of people stay fit through badminton, cricket, Sunday runs, and evening walks — yet traditional apps only care about bench press numbers.
4. **Lonely grinding:** Working out solo gets boring fast, and giant public fitness feeds feel performative instead of supportive.

Solving this matters because **consistency beats intensity** — and people stay consistent when movement feels social, playful, and forgiving.

---

## Our Solution

FitToli combines **structured simplicity** with **high-vibe social loops** in one dark-lime (`#050706` + `#B7FF00`) mobile-first experience:

- **Zero-account entry:** Anonymous browser identity with nickname, avatar colour, and custom fitness logo emblem — no email, no password, no DOB, no weight/height forms.
- **Supportive, never guilt:** Tired today? Drop to fewer sets or a **10-minute version**. Missed 4+ days? Get a warm **Welcome Back** banner instead of a broken-streak penalty.
- **Identity beyond the gym:** Log gym lifts *and* badminton, cricket, running, walking, cycling, football, yoga, or swimming — all feeding into your **Me** portfolio and **FitToli Wrapped**.
- **Small-crew accountability:** A private 2–5 person **Toli Trail** moves forward together based on **% of each person's own plan**, so a day-1 beginner and a seasoned lifter can actually compete fairly.

---

## Key Features & Why People Love Them

### Implemented Features (P0 & P1)

| Feature | What It Does | Why Gen Z & Everyday Users Find It Fun |
|---|---|---|
| **Identity Setup (`FR-001`–`FR-004`)** | Anonymous entry with nickname, 6 curated avatar colours, **8 selectable identity logo emblems**, and multi-choice sport interests — zero email/DOB/body metrics. | Feels like picking your **main character badge** in a game, not filling out a hospital form. |
| **4-Step Smart Onboarding (`FR-010`–`FR-036`)** | Builds a personalized weekly plan from **31 curated exercises** (including walking & mobility) in under 60 seconds. Swap moves and tweak sets (`1–4`) / reps (`1–20`). | Instant gratification — you're ready to move before you finish your coffee. |
| **Readiness-Aware Workouts (`FR-040`–`FR-054`)** | Daily **Ready / Normal / Tired** check-in, one-exercise-per-screen logging, rest timer, **10-min version**, optional **Pain?** safety sheet, and effort rating (**Easy / OK / Hard**). | Zero spreadsheet energy. Low battery? The app adapts *with* you instead of judging you. |
| **Toli Trail — Squad Accountability (`FR-060`–`FR-076`)** | Private squads (2–5 friends) via invite link (`/toli/join/:code`). Every planned set pushes a **winding shared SVG Trail** with member footprints, cheers, and opt-in nudges (max 1/day). | Like Duolingo meets Mario Kart for your group chat — fair **weekly %** means beginners can lead the squad. |
| **FitToli Wrapped (`/wrapped`)** | Spotify Wrapped-style **6-slide interactive story deck** with **Monthly & Yearly** views: total sessions, minutes moved, top sport, planned sets, favourite move, events joined, certificates, and your **fitness archetype** (*Sunrise Pacer*, *Toli Captain*, *All-Rounder*, etc.). | Instant main-character energy. Copy-ready captions make your monthly consistency flexable and fun to share. |
| **Multi-Sport Logging (`LogActivitySheet`)** | 2-tap logger on **Today** for **Gym, Running, Badminton, Cricket, Walking, Cycling, Football, Yoga, Swimming, and Home Workout**. | Because a 90-minute badminton smash or twilight box-cricket match *definitely* counts as fitness. |
| **Fun Fitness Facts (`FunFactCard`)** | **20 curated, hilarious & surprising fitness facts** (Greek "gymnasium" trivia, masseter muscle power, *fartlek* meaning, myth-busting) with tap-to-shuffle **Next** button on **Today**, **Session Summary**, and **Events**. | Micro-dopamine between sets — you finish every workout a little fitter *and* a little funnier. |
| **FitSnap & Share Cards (`FR-085`, `FR-087`)** | Canvas-generated **PNG achievement cards** (Square & Story formats, zero body data) plus editable Journey Post drafts. | Aesthetic dark-lime graphics built straight for Instagram Stories & WhatsApp status. |
| **Me Portfolio & Comeback (`FR-080`–`FR-095`)** | Real-log stats, PRs with clear reasons, weekly consistency & progression charts, optional hideable planned-day streak, transparent badges, and a **4+ day Welcome-Back** reset without doubling volume. | Progress you can actually see — without a red "STREAK LOST" jump-scare. |
| **AI Plan Generator (`FR-130`–`FR-136`)** | Server-side `POST /api/plan` powered by Gemini with strict validation, prompt-injection guard, rate limiting, 8s timeout, and automatic deterministic **Standard plan** fallback. | Smart coaching suggestions that *never* hallucinate unsafe exercises or leak your identity. |
| **Guided Demo & Offline PWA** | One-tap **Try the demo** mode loads cohesive sample data with a guided banner + clean exit. Works offline via `public/sw.js` service worker. | Anyone can explore the whole app in 10 seconds with zero setup. |
| **Opt-in Daily Reminder** | Friendly, non-guilt reminder toggle with preferred time selector on **Me** (strictly off by default). | A gentle tap on the shoulder when *you* want it — never spam. |

### Sample / Roadmap Preview Features (Clearly Labelled with `SampleBadge`)

- **Community Events & Digital Certificates (`/events`):** Preview **Sunday Sunrise Coffee Run**, **Every Morning 20-Min Run Club**, **Weekend Smash Badminton Social**, **Twilight Box Cricket Friendly**, and **Sunday Reset Walk & Mobility** — complete with sample sponsor coffee perks, **Participant / Co-organiser** roles, profile event stats, and **downloadable PNG certificates**. *(Sample data only — no live payments or real sponsors.)*
- **Rewards & Points Ledger (`/rewards`, `FR-110`–`FR-111`):** Deduplicated points for planned sets, consistency, comebacks, and cheering friends. *(Partner offers are sample previews.)*
- **Discover & Trendsetters (`/discover`, `FR-120`–`FR-125`):** Opt-in (off by default) local groups and adaptable creator routines with two-way Block & Report controls. *(P2 roadmap preview — sample data only.)*

---

## Demo and Screenshots

**Live Application:** [fit-toli.vercel.app](https://fit-toli.vercel.app/) *(tap **Try the demo** on the Welcome screen to explore instantly)*

### Weekly Plan (Mobile View)

<p align="center">
  <img src="docs/screenshots/plan.jpg" alt="FitToli Weekly Plan screen" width="320" />
</p>

### Toli Trail — Friends Over Followers

![FitToli Toli Trail screen with guide panels](docs/screenshots/toli-trail.jpg)

### Me & Share — Personal Bests, Badges & Portfolio

![FitToli Me & Share portfolio screen](docs/screenshots/me-portfolio.jpg)

---

## Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19 + TypeScript (`strict: true`) + Vite 6 | Fast, type-safe, mobile-first SPA |
| **Styling & Design** | Tailwind CSS + CSS Custom Properties (`Gilroy` / `Manrope`) | Exact dark-lime design system (`#050706`, `#B7FF00`, glass nav) |
| **Routing & Icons** | React Router 7 + Lucide React | Client navigation, accessible UI icons & avatar emblems |
| **Backend & DB** | Supabase (Anonymous Auth, Postgres, RLS, Realtime) | Optional cloud sync, squad invites & Row-Level Security |
| **AI Endpoint** | Vercel Serverless (`api/plan.ts`) + Gemini API | Constrained, validated AI plan generation with rules fallback |
| **PWA & Offline** | Service Worker (`public/sw.js`) + `localStorage` queue | Offline shell caching & idempotent mutation sync |
| **Testing** | Node.js built-in test runner (`node --test`) + ESLint + `tsc` | Deterministic rules, stats, rewards, privacy & AI contract tests |

---

## System Architecture

```mermaid
flowchart LR
    U[User on Mobile / Desktop PWA] --> UI[React 19 + Tailwind UI]
    UI --> L1[Rules & Progression Engine]
    UI --> L2[Wrapped, Stats & Activity Store]
    UI --> L3[Local Persistence + Sync Queue]
    L3 -->|Optional Cloud Sync| SB[(Supabase: Auth + Postgres + RLS + Realtime)]
    UI -->|POST /api/plan| API[Vercel Serverless Validator]
    API -->|Server-side Key Only| AI[Gemini API]
    AI -->|Strict Schema & Safety Check| API
    API -->|Valid AI Plan or Rules Fallback| UI
```

### Core Components

- **`src/lib/rules.ts`:** Deterministic weekly plan builder & movement-pattern swap validator (works 100% offline).
- **`src/lib/progression.ts` & `src/lib/progressStats.ts`:** Explainable progression suggestions, injectable-clock PRs, weekly/monthly recaps, optional streak, and comeback logic.
- **`src/lib/activityStorage.ts` & `src/lib/wrappedStats.ts`:** Local storage and analytics for multi-sport activities, community event registrations/certificates, reminders, and Monthly/Yearly Wrapped.
- **`src/data/funFacts.ts` & `src/data/communityEvents.ts`:** Curated fitness trivia (20 facts) and clearly labelled sample community events.
- **`api/plan.ts` & `api/_planValidator.ts`:** Serverless AI endpoint stripping personal identifiers, blocking prompt injection, enforcing rate limits & timeouts, and falling back safely to the Standard plan.

### Workflow

1. **Enter anonymously** → pick nickname, avatar colour, and optional identity logo.
2. **4-step setup** → select goal, experience, weekly rhythm, environment/equipment, and multi-choice sport interests.
3. **Preview & accept** → customize swaps/sets/reps (or try AI plan preview) before activating.
4. **Move & log** → run a guided workout, log badminton/cricket/running in 2 taps, or check in at a sample Sunday Run for a PNG certificate.
5. **Celebrate together** → advance the shared **Toli Trail**, discover fun facts, export Share Cards, and replay your **Monthly / Yearly Wrapped**.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20` (required for `node --test` TypeScript test execution)
- **npm** `>= 10`
- Optional: A **Supabase** project (for multi-device/squad sync) and a **Gemini API key** (for `/api/plan`)

### Installation

```bash
git clone https://github.com/byteninja01/Fit-Toli-.git
cd Fit-Toli-
npm install
```

### Environment Configuration

Copy the template environment file (FitToli works fully in **local-only mode** even without keys):

```bash
cp .env.example .env.local
```

| Variable | Description | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Public Supabase project URL | Optional (cloud sync & live squads) |
| `VITE_SUPABASE_ANON_KEY` | Public Supabase anon key (protected by RLS) | Optional (cloud sync & live squads) |
| `GEMINI_API_KEY` | **Server-only** Gemini key for `/api/plan` (never `VITE_`-prefixed) | Optional (AI plan suggestions) |
| `GEMINI_MODEL` | Optional model override (default: `gemini-2.5-flash-lite`) | Optional |

> **Security note:** Never commit `.env` or `.env.local` to Git. All AI provider keys stay strictly server-side inside `api/`.

### Run the Application

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## Usage

### Quick Ways to Explore

1. **Instant Demo:** Click **Try the demo (sample data)** on `/welcome` to explore a populated Toli Trail, weekly plan, stats, and rewards immediately.
2. **Real Anonymous Setup:** Enter a nickname, choose your colour + **Identity logo**, confirm 18+, pick your sports (Cricket, Badminton, Gym, Running, etc.), and generate your weekly plan.
3. **Log Everything:** Start a guided workout from **Today**, or tap **Log a sport** for non-gym activities.
4. **Community Events & Certificates:** Open `/events` from **Today**, **Toli**, or **Me** → join a sample Sunday run as Participant or Co-organiser → check in to download your **PNG certificate**.
5. **FitToli Wrapped:** Open **Me** → tap **Open** on **FitToli Wrapped** (`/wrapped`) to swipe through Monthly or Yearly story slides (includes a labelled sample preview if you have zero logs).

### Available Scripts

```bash
npm run dev         # Start local Vite dev server
npm run type-check  # Strict TypeScript check (app + node configs)
npm run lint        # Run ESLint across the repository
npm test            # Run all 32 unit & security contract tests
npm run build       # Type-check and build production bundle to dist/
npm run preview     # Preview the production build locally
```

---

## Project Structure

```text
FitToli/
├── api/                         # Vercel serverless endpoints (AI plan, validator, rate limit, keep-alive)
├── docs/                        # SRS v2.0, demo script, one-page note, APK guide, AI notes log
├── public/                      # PWA manifest, service worker (sw.js), exercise SVG illustrations
├── src/
│   ├── data/                    # Curated exercises, challenges, fun facts, sample squads & events
│   ├── features/
│   │   ├── discover/            # P2 opt-in local groups & trendsetters preview
│   │   ├── events/              # Community Events & downloadable PNG certificates
│   │   ├── me/                  # Portfolio, charts, PRs, reminders, events & multi-sport stats
│   │   ├── onboarding/          # Anonymous Welcome (logo/colour) & 4-step setup (interests/plan)
│   │   ├── plan/                # Plan preview, swaps, edits & AI plan sheet
│   │   ├── rewards/             # Deduplicated points & sample reward preview
│   │   ├── session/             # Active workout logger & session summary (+ fun fact)
│   │   ├── share/               # Canvas PNG Share Card & Journey Post draft
│   │   ├── snap/                # Quick FitSnap capture & share flow
│   │   ├── today/               # Readiness check-in, weekly target, FunFactCard & LogActivitySheet
│   │   ├── toli/                # Squad creation/joining, winding Toli Trail & cheers
│   │   └── wrapped/             # 6-slide Monthly & Yearly Wrapped story deck
│   ├── lib/                     # Pure rules, stats, wrapped, storage, sync queue & Supabase client
│   ├── ui/                      # Design-system primitives (Button, Card, BottomNav, AvatarBadge, FunFactCard)
│   ├── App.tsx                  # Routes & app shell
│   └── index.css                # Design tokens & typography variables
├── supabase/                    # SQL schema & RLS isolation tests
├── .env.example                 # Safe environment variable template
└── README.md                    # You are here
```

---

## Testing and Evaluation

### Run Tests

```bash
npm run type-check
npm test
npm run lint
npm run build
```

### Evaluation Methodology

- **Deterministic Plan Engine (`src/lib/rules.test.ts`):** Validates plan generation across every onboarding option combination, movement-pattern swaps, and set/rep bounds (`1–4` sets, `1–20` reps).
- **Progression & Stats (`src/lib/progression.test.ts`, `src/lib/progressStats.test.ts`):** Uses injectable clocks to verify local Monday week boundaries, PR detection, optional planned-day streaks, and 4+ day welcome-back rescheduling.
- **Rewards & Privacy (`src/lib/rewards.test.ts`, `src/lib/discover.test.ts`):** Ensures extra unplanned sets never inflate Trail points, duplicate events never double-count, discovery defaults to OFF, and blocking hides entities in both directions.
- **AI Security & Contract (`api/plan.test.ts`):** Verifies personal ID stripping, prompt-injection blocking, unknown exercise ID rejection, timeout fallback, out-of-range rejection, and rate limiting.

---

## Results

Latest verified local build checks:

| Check | Result |
|---|---|
| TypeScript (`npm run type-check`) | `0` errors (`strict: true`) |
| Automated Tests (`npm test`) | `32 / 32` passed across `10` suites |
| ESLint (`npm run lint`) | `0` errors (`1` non-blocking Fast Refresh warning) |
| Production Build (`npm run build`) | Built cleanly to `dist/` |

---

## Limitations

- **Sample / preview modules:** Community Events, sponsor coffee perks, Discover groups/trendsetters, and Reward partner offers currently run on **clearly labelled sample data** (`SampleBadge`) — no live payments, sponsor redemption backends, or GPS tracking are enabled.
- **Privacy-first data boundaries:** By design (`FR-002`, `FR-003`, `NFR-009`), FitToli does **not** collect real names, emails, dates of birth, weight, height, body photos, or exact GPS coordinates.
- **Local-first storage:** Without Supabase configured, data stays in browser storage; clearing browser data or switching devices may start a new anonymous identity.
- **Font availability:** `Gilroy` is declared as the primary typeface with `Manrope` loaded via Google Fonts as the free fallback when licensed Gilroy files are not installed locally.
- **Browser notifications:** Daily workout reminders store your preferred time locally and request browser notification permission; scheduled background push requires a connected push service.
- **Not medical advice:** FitToli provides general fitness information only. If you feel pain or discomfort, stop exercising and consult a qualified professional.

---

## Roadmap

- [x] Anonymous onboarding, avatar colour & identity logo picker
- [x] Deterministic 4-step weekly plan generator (`31` exercises) + swaps & edits
- [x] Readiness-aware workout sessions, 10-min option & progression suggestions
- [x] Shared **Toli Trail** squads with cheers, opt-in nudges & Supabase RLS schema
- [x] Multi-sport logging (Gym, Running, Badminton, Cricket, Walking, Cycling, Football, Yoga, Swimming)
- [x] **20** curated Fun Fitness Facts between workouts
- [x] **Monthly & Yearly Wrapped** 6-slide interactive story deck
- [x] Community Events preview with **Participant & Organiser PNG certificates**
- [x] Constrained server-side AI plan endpoint (`/api/plan`) with safe fallback
- [x] Guided Demo mode, offline PWA shell & Canvas Share Cards
- [ ] 9:16 downloadable PNG export for **Wrapped** story slides
- [ ] Interactive **Finisher Coffee Pass** QR preview for sponsored community runs
- [ ] Live backend for real community event hosts & verified partner perks
- [ ] Weekly % **Toli Rivalry** leaderboard snapshot
- [ ] Web Push scheduled daily reminder delivery via service worker

---

## Contributing

Contributions, bug reports, new fun facts, and fresh sport ideas are always welcome!

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-cool-idea`
3. Make small, strictly typed changes following the design tokens in `src/index.css`.
4. Run `npm run type-check && npm test && npm run lint && npm run build`.
5. Commit with a clear message and open a Pull Request.

Please avoid committing secrets (`.env`, `.env.local`), personal data, or medical claims.

---

## License

This project is open source — add a `LICENSE` file (e.g., [MIT License](LICENSE)) to finalize licensing terms.

---

## Acknowledgements

- Exercise naming and foundational selection adapted from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense / public domain); see [src/data/ATTRIBUTIONS.md](src/data/ATTRIBUTIONS.md).
- Self-hosted movement-pattern SVG illustrations created for FitToli (`public/exercises/`).
- Built with [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Lucide Icons](https://lucide.dev/), [Supabase](https://supabase.com/), and [Manrope](https://fonts.google.com/specimen/Manrope).

---

## Contact

**Project Maintainer:** Ujjwal Kumar Sharma (`@byteninja01`)

- GitHub: [byteninja01](https://github.com/byteninja01)
- Repository: [byteninja01/Fit-Toli-](https://github.com/byteninja01/Fit-Toli-)
- LinkedIn: [Ujjwal Kumar Sharma](https://www.linkedin.com/in/ujjwal-kumar-sharma/)

---

<p align="center">
  <strong>Every rep moves you forward.</strong>
</p>
