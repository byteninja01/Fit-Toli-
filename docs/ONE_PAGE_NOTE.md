# FitToli — One-Page Product Note (Outline)

> Fill in every `[FILL IN]` section in your own words before submitting.

## 1. Target User
- Primary: Adult beginners and returning exercisers (18+) who want a simple starting plan and small-group accountability with 2–5 friends.
- Secondary: Invited friend joining via link in under a minute; solo evaluator exploring the guided demo.

## 2. The Problem I Chose
- `[FILL IN: Describe the specific beginner problem in your own words.]`

## 3. What Beginner Interviews Said
- `[FILL IN: Summarize 3–5 beginner interviews (no real names!). If you did not run interviews, explicitly state that these decisions are assumptions/hypotheses.]`

## 4. The One Core Idea (Toli Trail)
- Every completed **planned set** adds 1 step to the shared **Toli Trail**. Unplanned extra sets add 0 steps (never rewards overtraining). Earned progress never goes backwards — even if a member leaves or resets.

## 5. My Three Key Decisions (and What I Rejected)
1. **Decision 1:** `[FILL IN: e.g., Invite-link squads now vs. open stranger matching — why?]`
2. **Decision 2:** `[FILL IN: e.g., Weekly target / non-punitive Toli Trail vs. daily streak — why?]`
3. **Decision 3:** `[FILL IN: e.g., AI as optional validated proposal with rules fallback vs. AI-only app — why?]`

## 6. What Is Built vs. Roadmap
- **Built & testable (P0 + P1):** Anonymous entry, 4-step onboarding, rules-based plan + swap/edit/accept, one-tap session logging with refresh durability, readiness check-in, 10-min comeback, Toli Trail + cheers + opt-in nudges, Me portfolio + recaps + badges, Share card PNG + Journey post draft, idempotent Rewards ledger, `/api/plan` server validation & fallback, guided `"Try the demo"` mode, PWA shell.
- **Sample Preview Only (P2 Roadmap):** Local discovery & Trendsetters (`/discover`, opt-in OFF by default, sample data only), sample reward partner offers (`"Sample offer - no real partner"`).
- **Explicitly Excluded:** Body-type matching, GPS/exact location, chat/DMs, public user posts, camera form check, meal/calorie logging, real payments.

## 7. What AI Does (and Does Not Do)
- Server-only `POST /api/plan` uses `GEMINI_MODEL` (`gemini-2.5-flash-lite` default) to pick from allow-listed exercise IDs and give a short reason.
- Never receives nicknames, emails, invite codes, DOB, or body data.
- Validates JSON schema, IDs, sets (`1–4`), reps (`1–20`), duration budget, and safety keywords; 8s timeout; falls back to deterministic **Standard plan** on any failure.

## 8. Limitations & Next Steps
- `[FILL IN: Honest limitations you noticed during testing and what you would validate next.]`
