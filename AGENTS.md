# FitToli — Agent Engineering Rules

Always follow these rules when working on FitToli. Source of truth: [docs/SRS.md](docs/SRS.md) (v2.0).

## 1. Follow SRS requirement IDs
- Reference exact requirement IDs (`FR-xxx`, `NFR-xxx`, `AT-xxx`) in code comments, PRs, and task summaries.
- Build **P0** first, then **P1** only after P0 acceptance tests pass. Treat **P2** items as roadmap only — never present them as implemented.
- Do not build features before the foundation and deployment shell are verified.

## 2. No secrets in code
- Never commit API keys, tokens, `.env`, or `.env.local` files (NFR-008).
- Keep AI provider keys strictly server-side inside `api/` (never prefixed with `VITE_`).
- Client-side Supabase config must use the public anon key protected by Row-Level Security.

## 3. No medical claims
- FitToli provides general fitness information only and is **not** medical advice (FR-004, FR-023, FR-053, NFR-014).
- Never diagnose, treat, prevent injury, prescribe extreme diets, or guarantee body transformations.
- If pain or discomfort is reported, advise stopping the exercise and consulting a qualified professional.

## 4. No real personal data
- Never include real names, emails, dates of birth, body measurements, body photos, medical history, or precise location data (FR-002, FR-003, NFR-009).
- Use anonymous sessions with nickname and avatar colour only.

## 5. Label all sample data
- Clearly mark all demo/sample squads, members, stats, and preview values using `SampleBadge` or explicit copy (FR-006, FR-066, R-07).
- Never mix sample records with real user records.

## 6. No dead buttons
- Every interactive control must perform a real action (navigate, toggle state, open sheet, submit, or trigger feedback).
- Do not render unimplemented stubs that do nothing on click.

## 7. Small, readable files & UI standards
- Keep files small, focused, and organised by feature (`src/features/`, `src/ui/`, `src/lib/`, `src/data/`).
- Use TypeScript strict mode (`strict: true`) with no `any` shortcuts.
- Maintain design tokens as CSS variables in `src/index.css`:
  - Background `#050706`, top glow `#101A10`, cards `#0E1410` to `#151F16`, border `rgba(255,255,255,0.09)`, accent `#B7FF00`, accent ink `#101800`, main text `#F4F7F2`, secondary `#A4AEA5`.
  - Font: Gilroy (Manrope fallback), bold headings, `tabular-nums` for large numbers.
- Mobile-first at 360px; centred phone frame on laptop (NFR-002).
- One main action per screen. Tap targets at least `44px × 44px` (NFR-004). Visible focus states and never rely on colour alone (NFR-005).
- Theme line: *"Every rep moves you forward."* Tone: supportive, never guilt (FR-091, FR-092).

## 8. End-of-task reporting
After completing each task, always include:
1. **Changed files** — concise list of created/modified/deleted files.
2. **How to test** — exact commands and manual checks to verify the change.
