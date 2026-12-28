# Software Requirements Specification

Product: beginner squad fitness web app (name: your choice; "the app" here)
Version 0.1, 28 Dec 2026. Assumes Concept A (Squad Trail). Numbers marked (D) are design choices you may change, not research findings.

## 1. Purpose and scope

Help a beginner start, and come back, with 2 to 5 friends. Mobile-first web app, shown in a phone frame on desktop, no login screen, no install.

**Out of scope:** stranger matching, location, camera form check, food or calorie logging, chat, public profiles, payments, real sponsors, push notifications, native builds.

## 2. Users

- **Starter (primary):** 18+, new or returning, unsure what to do, 2 to 4 days a week.
- **Invited friend:** arrives from a link; must reach the squad in under a minute (D).

## 3. Constraints

- Due 30 Dec 2026, 11:59 PM IST.
- Theme: background #050706, top glow #101A10, cards #0E1410 to #151F16, accent #B7FF00, text #F4F7F2, secondary #A4AEA5, Manrope, main button text #101800, 14 px radius; cards 15 to 20 px; floating glass bottom bar; one main action per screen.
- No medical claims, no real personal data, no secrets in the repo, borrowed code and data credited.

## 4. Functional requirements

Priority: P0 must ship, P1 if P0 is tested, P2 roadmap only.

### 4.1 Identity
- **FR-01 (P0)** On first visit, create an anonymous session silently. *Accept:* a private window reaches onboarding with no form asking for email or password.
- **FR-02 (P0)** User picks a nickname and avatar colour. No real name, photo, age or weight stored.
- **FR-03 (P1)** "Reset my data" removes the user's records.

### 4.2 Onboarding and plan
- **FR-10 (P0)** At most 4 questions: days per week (2-4), minutes (10/20/30/45), place (home/gym), experience (never/some). Plus an 18+ confirmation and a safety notice.
- **FR-11 (P0)** Generate a week of full-body sessions from a curated catalogue of about 30 exercises (D). *Accept:* every exercise matches the chosen place; a plan appears even when the AI is unavailable.
- **FR-12 (P0)** Each exercise shows sets, rep range, 2 to 3 short instructions and an image if available.
- **FR-13 (P0)** Swap an exercise for one with the same movement pattern. Edit sets and reps within limits (1-4 sets, 1-20 reps) (D).
- **FR-14 (P2)** Build a plan from blank.

### 4.3 Workout session
- **FR-20 (P0)** Today screen shows one action: Start.
- **FR-21 (P0)** Session shows one exercise at a time, values prefilled from the last session or plan. One tap on "Done" logs the set. Weight and reps are optional edits.
- **FR-22 (P0)** A check-in before starting: Ready / Normal / Tired. Tired offers fewer sets.
- **FR-23 (P0)** "10-minute version" is always available.
- **FR-24 (P0)** A session can be ended early; completed sets count.
- **FR-25 (P0)** Refreshing mid-session loses nothing.
- **FR-26 (P1)** End with one effort tap: Easy / OK / Hard.

### 4.4 Squad and trail
- **FR-30 (P0)** Create a squad and get an invite link containing a random code. Maximum 5 members (D).
- **FR-31 (P0)** Opening the link lets a new user join. *Accept:* two separate browsers see each other's progress.
- **FR-32 (P0)** Each completed planned set adds one step to the trail. Extra sets beyond the plan add none, so the app never rewards overtraining. Steps are never removed.
- **FR-33 (P0)** The trail shows checkpoints and each member's footprints.
- **FR-34 (P0)** One-tap cheer on a friend's session. No free-text in this version.
- **FR-35 (P0)** A "demo squad" with clearly labelled sample members, so a solo evaluator sees a full screen. Sample data is never presented as real.
- **FR-36 (P1)** Leave a squad.

### 4.5 Progress and return
- **FR-40 (P0)** Weekly target equals planned days. Show "2 of 3 this week". No daily streak. "Weeks completed" only increases. Weeks start Monday in local time.
- **FR-41 (P0)** After 4 or more days away (D), show a welcome-back screen offering a short session, with no mention of failure.
- **FR-42 (P0)** Profile shows sessions, weeks completed and personal bests (more reps, more weight, or first time doing a movement).
- **FR-43 (P1)** Share card as an image (Web Share API, download fallback) showing nickname and effort. Body data never appears.
- **FR-44 (P1)** Missed planned day moves to the next open day; no doubling up.

### 4.6 AI
- **FR-50 (P1)** AI picks exercises from the catalogue for the first plan and gives a one-line reason.
- **FR-51 (P1)** "Adjust my week" takes a short note ("only dumbbells", "busy this week") and proposes changes the user accepts or rejects.
- **FR-52 (P2)** AI-written weekly squad challenge.

### 4.7 Roadmap only
Partner rewards, opt-in matching, camera form feedback, meal logging, user-written posts (needs moderation).

## 5. Business rules (design rules, not medical advice)

- Progression: if all sets reach the top of the rep range and effort is Easy or OK, add 1 to 2 reps next time; at the top of the range, suggest a small weight increase.
- Effort Hard twice running: hold or reduce.
- Never increase sets and weight in the same week.
- Copy says "stop if something hurts and ask a qualified professional". The app does not diagnose.

## 6. Screens

Welcome > Questions (4) > Plan preview > Squad (create / join / skip) > **Today** > Session > Done (trail moves) .
Bottom bar: Today, Plan, Squad, Me.

Every list needs empty, loading and error states.

## 7. Data model (Postgres)

| Table | Fields |
|---|---|
| profiles | id (= auth uid), nickname, colour, place, days, minutes, experience, created_at |
| plans | id, user_id, week (jsonb), source (ai/rules), updated_at |
| sessions | id, user_id, started_at, ended_at, readiness, effort, is_short |
| set_logs | id, session_id, exercise_id, set_no, reps, weight, planned (bool) |
| squads | id, name, code (unique), created_by |
| squad_members | squad_id, user_id, joined_at |
| cheers | id, session_id, from_user, created_at; unique(session_id, from_user) |

Exercises are a static JSON file in the repo. Trail steps are **calculated** from set_logs, not stored, so they cannot drift.

**Access rules (row-level security):** users read and write only their own rows. Squad-mates see nickname, colour, step counts and session dates through a restricted function, never weights. Joining goes through a server function that checks the code and the member limit. When a member leaves, their steps leave the trail total (D); state this in the UI, or snapshot steps if you want "never goes back" to hold.

## 8. AI contract

`POST /api/plan` (server only; key in environment variable)

- Input: days, minutes, place, experience, optional note (max 200 chars), allowed exercise IDs.
- Output JSON: `{days:[{title, items:[{exerciseId, sets, repMin, repMax}]}], reason}`
- Validation: schema check; every ID in the allowed list; sets 1-4; reps 1-20; time budget respected.
- Any failure, timeout (8 s) or rate limit: use the rules-based template and label it "Standard plan".
- No nickname or identifiers sent. Treat the note as data, never as instructions.

## 9. Non-functional requirements

- Usable at 360 px width; tap targets at least 44 px.
- Text contrast checked; meaning never by colour alone.
- First screen usable within about 3 s on mobile data (target, measure it).
- If the database is unreachable, the plan and session still work from local storage and the squad screen says it is offline.
- Code split by feature; README explains data flow.

## 10. Acceptance test (run before submitting)

1. Private window: link to first logged set with no login.
2. Second browser joins by invite; steps appear in the first.
3. AI key removed: plan still generates.
4. Refresh mid-session: state kept.
5. Change device date 5 days ahead: welcome-back appears (if the app reads device time).
6. Laptop view looks like a phone.
7. Search the repo and built JavaScript for the AI key.
