**PRODUCT REQUIREMENTS / ROUND 2**

**FITTOLI**

Software Requirements Specification

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

A beginner-first fitness web app that connects structured workouts,
small-group accountability and visible personal progress.

**DOCUMENT VERSION**

Version 2.0 \| 28 December 2026 \| Status: Product and implementation
baseline

**Prepared for**

SKG Real Estate Developers LLP – AI Product Development & Agentic AI
Internship, Round 2

*App name: FitToli. No trademark or domain check has been done.*

# Document control

| **Field**               | **Value**                                                                               |
|-------------------------|-----------------------------------------------------------------------------------------|
| Product                 | Beginner-first social fitness web application (FitToli)                                 |
| Document                | Software Requirements Specification (SRS)                                               |
| Version / date          | 2.0 / 28 December 2026                                                                  |
| Status                  | Baseline for Round 2 implementation; scope decisions are explicit in this document      |
| Primary platform        | Mobile-first responsive web application / PWA-style experience                          |
| Primary audience        | Adults aged 18+ who are new to, or restarting, regular fitness training                 |
| Submission deadline     | Wednesday, 30 December 2026, 11:59 PM IST                                               |
| Product owner           | Candidate / project author                                                              |
| Implementation baseline | React + TypeScript + Supabase + server-side AI endpoint (subject to final stack choice) |

## Revision history

| **Version** | **Date**    | **Change summary**                                                                                                                                              |
|-------------|-------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 0.1         | 28 Dec 2026 | Initial draft: anonymous entry, weekly plan, logging, squads and Toli Trail.                                                                                    |
| 1.0         | 28 Dec 2026 | Expanded into detailed SRS; clarified product differentiation, privacy, acceptance criteria, AI contract, reward/discovery roadmap and submission requirements. |
| 2.0         | 28 Dec 2026 | Final: named FitToli; added walking and mobility, duration history, nudge, journey post, optional streak, block and report; added idea trace and open calls.    |

## Approval and change control

This document is a working product baseline. Any change that expands the
MVP must be checked against the deadline, the scored evaluation criteria
and the acceptance tests. A feature is not considered part of the MVP
merely because it appears in the future roadmap.

## Contents

- 1\. Introduction and purpose

- 2\. Product vision, goals and success measures

- 3\. Scope and release boundaries

- 4\. Users, personas and operating context

- 5\. Product principles and differentiation

- 6\. Functional requirements

- 7\. External interface requirements

- 8\. Data requirements and logical model

- 9\. Business rules and product logic

- 10\. Non-functional requirements

- 11\. Screen and navigation requirements

- 12\. Use cases and end-to-end flows

- 13\. Acceptance criteria and test plan

- 14\. Analytics and success measurement

- 15\. Security, privacy and safety controls

- 16\. Risks, assumptions and dependencies

- 17\. Future roadmap and explicit exclusions

- 18\. Round 2 release and submission checklist

- Appendix A. Requirement priority definitions

- Appendix B. Source and evidence notes

# 1. Introduction and purpose

## 1.1 Purpose

This SRS defines the user, product, functional, interface, data, safety,
security and quality requirements for a beginner-first social fitness
application. It is intended to guide design, implementation, testing,
demonstration and evaluation of the Round 2 submission.

The document separates three scopes: the minimum working product
required for the submission (P0), valuable enhancements that may be
implemented after the core loop is stable (P1), and longer-term product
opportunities (P2). This distinction prevents a broad product vision
from becoming an unfinished demo.

## 1.2 Product summary

The application helps an adult beginner or returning exerciser follow a
practical workout plan and stay consistent with a small group of
friends. It combines a guided weekly plan, low-friction workout logging,
group progress through a shared Toli Trail, and a personal record of
achievements.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Core product statement</strong></p>
<p>Help beginners know what to do, have people to progress with, and see
how far they have come. The product is a supportive companion, not a
strict instructor.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## 1.3 Intended audience for this SRS

- Product owner and evaluator: understand the target user, product
  choices, differentiation and success criteria.

- Design and engineering: implement the screens, data flows, APIs,
  validation and fallback behaviour.

- Tester: verify that each requirement has observable acceptance
  criteria.

- Candidate: use this document to explain product decisions and code
  during a live review.

## 1.4 Terms and definitions

| **Term**             | **Definition**                                                                                                                   |
|----------------------|----------------------------------------------------------------------------------------------------------------------------------|
| Squad                | A small group of 2–5 app users who progress towards a shared goal. The MVP uses invite links rather than open stranger matching. |
| Toli Trail           | The shared visual journey advanced by each member completing planned workout sets.                                               |
| Planned set          | A set that is part of the current accepted plan. Extra sets beyond the plan do not earn additional Trail progress.               |
| PR / personal record | A user’s best recorded performance for an exercise, based on the available logged data.                                          |
| Readiness check-in   | A self-reported pre-workout state: Ready, Normal or Tired. It is not a medical assessment.                                       |
| P0 / P1 / P2         | Priority classes defined in Appendix A: must ship, should ship if stable, and future roadmap.                                    |
| Anonymous session    | A browser-based identity created without asking the user for an email address or password.                                       |
| Share card           | A generated image that the user chooses to export or share outside the application.                                              |

# 2. Product vision, goals and success measures

## 2.1 Vision

Make the first months of a fitness journey easier to start and easier to
continue by connecting structure, shared progress and recognition.

## 2.2 Problem statement

Beginners can struggle because they do not know where to start, cannot
tell whether a generic routine fits them, find manual tracking
repetitive, train without social accountability, or lose momentum when
results are not immediately visible. The application addresses these
problems through a connected workflow rather than a collection of
disconnected fitness tools.

## 2.3 Product goals

- G-01: A new user can reach a useful first workout plan in
  approximately one minute, without an account form.

- G-02: A beginner can understand what to do in the next workout without
  researching exercises independently.

- G-03: Workout logging is low-friction; the plan pre-fills expected
  values and users can record completion with one tap.

- G-04: Friends can make progress together in a small squad, with each
  person’s contribution visible.

- G-05: A missed session does not erase prior progress or create
  guilt-based messaging.

- G-06: A user can see a meaningful fitness history through completed
  sessions, personal bests and milestones.

- G-07: AI improves plan selection or adaptation while remaining
  constrained, explainable and optional when unavailable.

## 2.4 Non-goals for the submission

- Replace a full gym management platform or a professional coach.

- Compete with entertainment-first short-video social networks.

- Provide medical diagnosis, injury assessment, rehabilitation or
  nutrition prescriptions.

- Build a public social network with open posting, direct messaging and
  creator monetisation.

- Launch real gym partnerships, payment flows or sponsor-funded offers
  in the Round 2 MVP.

## 2.5 Success measures

| **Measure**              | **Definition for the prototype**                                           | **Target / interpretation**                                     |
|--------------------------|----------------------------------------------------------------------------|-----------------------------------------------------------------|
| Onboarding completion    | Share of test users who reach a plan preview after starting onboarding.    | Target ≥ 80% in a small usability test; directional only.       |
| Time to first plan       | Elapsed time from first open to plan preview.                              | Target ≤ 60 seconds for a familiar test user.                   |
| Workout logging friction | Actions required to record a planned set.                                  | One primary completion action; optional edits remain available. |
| Squad activation         | A second browser joins a squad and sees shared progress.                   | Must pass in two separate browser sessions.                     |
| Plan usefulness          | User can explain the next workout and identify an appropriate alternative. | Qualitative feedback from 3–5 beginner interviews if available. |
| Comeback usability       | A returning user can restart without a penalty message or lost history.    | Must pass the welcome-back acceptance test.                     |
| AI reliability           | AI output validates against the allowed exercise catalogue and schema.     | Invalid output always falls back to a rules-based plan.         |

These are prototype targets, not claims of proven retention or health
outcomes. A short build challenge cannot establish long-term habit
formation.

# 3. Scope and release boundaries

## 3.1 MVP scope (P0)

The MVP must demonstrate one complete, working journey: anonymous entry
→ beginner onboarding → editable weekly plan → workout session →
low-friction logging → Toli Trail contribution → personal progress. A
labelled demo squad ensures that an evaluator can see a populated group
experience even when testing alone.

| **Included in P0**                 | **MVP behaviour**                                                                         |
|------------------------------------|-------------------------------------------------------------------------------------------|
| Anonymous entry and simple profile | No email/password screen; nickname and avatar colour only.                                |
| Beginner onboarding                | Short setup for goal, experience, days, duration and workout environment.                 |
| Rules-based weekly plan            | Generated from a curated exercise catalogue; works with AI disabled.                      |
| Plan preview and editing           | Swap equivalent exercises and adjust sets/reps within defined limits.                     |
| Workout session                    | One exercise at a time, prefilled target, one-tap set completion, early finish supported. |
| Readiness and short session        | Ready / Normal / Tired; optional 10-minute version; Tired can reduce planned volume.      |
| Squad creation and joining         | Invite code/link, maximum five members, visible shared progress.                          |
| Toli Trail                         | Planned set completion moves a shared marker; individual footprints remain visible.       |
| Progress profile                   | Session count, completed weeks and personal bests from real logs.                         |
| Comeback experience                | No loss of earned progress; friendly return after inactivity and short-session option.    |

## 3.2 P1 scope: implement only after P0 is stable

- AI-assisted plan selection from the approved catalogue, with a
  one-line explanation and deterministic fallback.

- AI-assisted weekly adjustment from a short user note, accepted or
  rejected by the user.

- Shareable achievement card generated as PNG, with download fallback.

- Weekly discovery suggestion or exercise variation that respects the
  current plan.

- Effort rating after a session and a simple history of self-reported
  readiness/effort.

- Progression suggestions based on logged performance and effort.

- One-tap positive reactions (cheers) if the squad loop is stable.

- Weekly personal plan-completion percentage shown as context, not a
  public absolute ranking.

## 3.3 P2 / future roadmap

- Opt-in discovery of local fitness communities by broad locality,
  preferred gym, workout timing, goal and experience.

- Trendsetter or trainer inspiration: follow trusted creators, save
  curated routines and adapt them to a beginner’s plan.

- Partner rewards marketplace, sponsored challenges and real redemption
  offers.

- Camera-based exercise-form feedback, only after technical validation
  and suitable safety review.

- Meal logging, food recognition and nutrition planning; excluded from
  this product release.

- Public profiles, user-generated posts, comments and direct messaging,
  after moderation, reporting and privacy controls exist.

- Native mobile applications; the challenge requires a
  browser-accessible web app, not an APK.

## 3.4 Explicit exclusions for this release

| **Excluded item**                     | **Reason / condition for reconsideration**                                                                                  |
|---------------------------------------|-----------------------------------------------------------------------------------------------------------------------------|
| Open stranger matching                | Cold-start and trust risk; the brief focuses on friends. Start with invite-link squads.                                     |
| Matching by body type                 | Not required for workout compatibility; creates sensitive body-image and privacy risks. Do not use as a matching dimension. |
| Precise live location or gym check-in | Not needed for the MVP; creates unnecessary location and safety risk.                                                       |
| Exact age and date of birth           | MVP only needs an 18+ confirmation. Future adult-only discovery may use optional broad age bands if justified.              |
| Chat and public user posts            | Require abuse reporting, moderation, blocking and privacy controls that are outside the deadline.                           |
| Real sponsor deals or payments        | Requires partner agreements and redemption infrastructure. Demonstrate as a future business model only.                     |
| Medical, injury or dietary advice     | Outside product competence and explicitly prohibited by the challenge guide.                                                |

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Scope control rule</strong></p>
<p>A feature that is not needed to demonstrate the complete beginner →
workout → squad progress loop must not delay that loop. P2 ideas may be
explained in the product note, but must not be presented as
implemented.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 4. Users, personas and operating context

## 4.1 Primary user: beginner or returning exerciser

| **Attribute** | **Description**                                                                                          |
|---------------|----------------------------------------------------------------------------------------------------------|
| Age           | 18 years or older. The application confirms adult status but does not store date of birth.               |
| Experience    | New to structured exercise, or returning after a break.                                                  |
| Motivation    | Wants to improve fitness, strength or general activity but is unsure how to stay consistent.             |
| Constraints   | Limited time, uncertain equipment access, unfamiliar exercise names, changing weekly schedules.          |
| Needs         | A clear next workout, approachable instructions, adjustable plan, visible progress and social support.   |
| Risks         | May compare themselves negatively, overdo training to earn points, or feel guilty after missed sessions. |

## 4.2 Secondary user: invited friend

An invited friend joins an existing squad through a link or code. The
joining flow should be understandable without a lengthy profile setup.
The friend chooses a nickname and avatar colour and sees the squad’s
shared goal and progress.

## 4.3 Evaluator / solo tester

An evaluator may open the public link without having friends available.
The application must therefore provide a clearly labelled demo squad
with sample members and sample activity. Demo data must never be
represented as real users or real participation.

## 4.4 Example personas

| **Persona**            | **Need**                                               | **Design implication**                                                           |
|------------------------|--------------------------------------------------------|----------------------------------------------------------------------------------|
| First-time gym-goer    | Does not know which exercises, sets or reps to choose. | Simple onboarding, curated plan, plain-language exercise cues and substitutions. |
| Returning beginner     | Has missed workouts and feels they are starting over.  | Welcome-back state, movable session and short comeback workout.                  |
| Friend-group organiser | Wants a shared goal and an easy way to invite friends. | Invite link, shared Trail, member footprints and simple reactions.               |
| Self-motivated learner | Wants to see improvement and share achievements.       | Private progress profile, PR history and exportable share card.                  |

## 4.5 Operating environment

- Modern mobile browsers are the primary environment. Desktop browsers
  display the same experience inside a centred phone-width frame.

- The app must be usable at a viewport width of 360 CSS pixels and
  should adapt to common mobile screen sizes.

- The application must not require an APK or native installation.

- Core plan preview and an in-progress session should remain usable if
  the database connection is temporarily unavailable.

- A network connection is needed for shared squad synchronisation and
  server-side AI requests.

# 5. Product principles and differentiation

## 5.1 Product principles

| **Principle**                                  | **Requirement implication**                                                                         |
|------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| Guidance before gamification                   | Users must know what to do before being asked to compete or earn rewards.                           |
| Progress over pressure                         | No loss of earned progress, shaming copy or public ranking by body weight, calories or lifted load. |
| Friends over follower counts                   | MVP squad is small and invite-led. The product is not an open social feed.                          |
| Personal improvement over absolute performance | Recognise progress relative to the user’s own plan and past performance.                            |
| Low-friction logging                           | Prefill planned values. A user should not have to re-enter every set from scratch.                  |
| AI with boundaries                             | AI proposes; deterministic validation checks; the user remains in control.                          |
| Share achievements, not private body data      | Share cards include only user-approved achievement details.                                         |

## 5.2 Intended differentiation

The product does not claim to invent workout tracking, PRs, social feeds
or share cards. Competitor products already offer overlapping
capabilities. The proposed differentiation is the combination and
sequencing of these capabilities for a beginner: a structured next step,
a small friend squad, a shared progress mechanism and a personal fitness
journey.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Positioning statement</strong></p>
<p>A place where beginners find a clear path, progress with a small
circle of friends, and build a fitness identity through real
effort.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

## 5.3 Signature mechanic: Toli Trail

The Toli Trail is a shared visual journey. Each member advances the
trail by completing sets that were part of that member’s accepted plan.
Extra sets do not generate extra Trail distance. Each member’s
contribution is shown separately so the group total does not hide
individual effort.

- A shared goal and checkpoint give the group something to work towards
  together.

- A member completing a shorter planned session still contributes;
  contributions are based on planned work, not absolute load or total
  volume.

- A missed day does not move the Trail backwards. The member can return
  with a shorter session.

- The group view shows footprints or contribution markers for each
  member.

- No member is required to complete a session to allow others to
  progress; avoid relay mechanics that block the group.

## 5.4 Relationship to competitor products

Strava, Hevy and group-challenge products provide overlapping
capabilities such as activity sharing, exercise logging, routines, PRs,
clubs, challenges or leaderboards. The product must not claim these
individual features are unique. Competitive differentiation should be
framed as a hypothesis about the beginner experience and validated
through short user interviews and hands-on competitor checks.

# 6. Functional requirements

Each requirement has a unique identifier and priority. P0 requirements
define the minimum working submission. P1 requirements are implemented
only after P0 acceptance tests pass. P2 requirements are roadmap items
and are not required in the Round 2 build.

## 6.1 Entry, anonymous identity and profile

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                |
|--------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-001 | P0           | The application shall create or restore an anonymous browser session without asking for an email address or password. Acceptance: a private test browser can reach onboarding without an account form. |
| FR-002 | P0           | The user shall choose a nickname and an avatar colour. Acceptance: the nickname and colour appear consistently in the Today, Squad and Me screens.                                                     |
| FR-003 | P0           | The application shall collect an 18+ confirmation before enabling the fitness experience. Acceptance: users cannot continue without confirming they are 18 or older; no date of birth is stored.       |
| FR-004 | P0           | The user shall be shown a short safety notice that the app provides general fitness information and is not medical advice. Acceptance: the notice is visible before plan generation.                   |
| FR-005 | P1           | The user shall be able to reset locally associated app data. Acceptance: a clear confirmation precedes deletion; the user is returned to the welcome screen.                                           |
| FR-006 | P0           | The app shall provide a clearly labelled sample/demo squad for solo evaluators. Acceptance: demo members are marked as sample data and are not mixed with real user records.                           |

## 6.2 Onboarding and user preferences

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                   |
|--------|--------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-010 | P0           | Onboarding shall capture the user’s primary goal (for example general fitness, strength or building a routine). Acceptance: the selected goal is stored and used to filter plan templates.                |
| FR-011 | P0           | Onboarding shall capture experience level (new or some prior experience). Acceptance: the plan uses the selected experience level.                                                                        |
| FR-012 | P0           | Onboarding shall capture available workout days per week (2–4) and preferred training duration (10, 20, 30 or 45 minutes). Acceptance: generated sessions respect the selected availability and duration. |
| FR-013 | P0           | Onboarding shall capture workout environment (home or gym) and available equipment. Acceptance: every recommended exercise is feasible in the selected environment.                                       |
| FR-014 | P0           | Onboarding shall be limited to four short steps and target completion in 60 seconds or less. Acceptance: a first-time user can complete the flow without reading long paragraphs.                         |
| FR-015 | P1           | The user may add a short optional planning note, such as limited dumbbells or a busy week. Acceptance: note length is capped at 200 characters and is treated as data, not an instruction to the AI.      |

## 6.3 Exercise catalogue

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                                                                       |
|--------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-020 | P0           | The app shall use a curated exercise catalogue with stable exercise IDs. Acceptance: every plan item references an existing catalogue item.                                                                                                                                   |
| FR-021 | P0           | Each exercise shall have a name, movement pattern, equipment requirement, target area, difficulty level, short instruction cues and optional image reference. Acceptance: an exercise card can display enough information for a beginner to understand the intended movement. |
| FR-022 | P0           | The catalogue shall include home and gym alternatives for common movement patterns. Acceptance: plan generation and exercise swaps do not select unavailable equipment.                                                                                                       |
| FR-023 | P0           | Exercise instructions shall use plain language and avoid diagnostic or treatment claims. Acceptance: no instruction implies that the app can assess injury or guarantee safety.                                                                                               |
| FR-024 | P1           | The app may offer a “Try something different” suggestion from the curated catalogue. Acceptance: the suggestion is optional and does not silently replace the accepted plan.                                                                                                  |
| FR-025 | P1           | The catalogue and plan may include walking and mobility sessions, so the app is not gym-only. Acceptance: these sessions have planned steps that count on the Trail by a stated rule.                                                                                         |

## 6.4 Workout plan generation and editing

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                         |
|--------|--------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-030 | P0           | The app shall generate a weekly plan from a deterministic rules-based template and the curated catalogue. Acceptance: a plan is produced when the AI service is unavailable.                                    |
| FR-031 | P0           | The plan shall respect user goal, experience, available days, duration and available equipment. Acceptance: the plan contains no exercise that requires unavailable equipment.                                  |
| FR-032 | P0           | The plan shall default to a simple, beginner-appropriate structure with manageable full-body sessions where appropriate. Acceptance: the plan preview identifies session duration and exercise sequence.        |
| FR-033 | P0           | Each plan item shall display exercise name, sets, rep range, brief cues, rest guidance where available and an alternative. Acceptance: the user can understand what is expected without searching another page. |
| FR-034 | P0           | The user shall be able to swap an exercise for another exercise with a compatible movement pattern and available equipment. Acceptance: the replacement persists after refresh.                                 |
| FR-035 | P0           | The user shall be able to edit sets and repetitions within configured limits. Default design limits: 1–4 sets and 1–20 repetitions. Acceptance: invalid values are rejected with a clear message.               |
| FR-036 | P0           | The user shall preview and accept the plan before it becomes the active plan. Acceptance: AI-generated or rules-generated content is not activated without user confirmation.                                   |
| FR-037 | P1           | The AI service may select exercises from the approved catalogue and provide a one-line rationale. Acceptance: all selected IDs pass server-side validation; otherwise the rules-based plan is used.             |
| FR-038 | P1           | The user may request an adjustment using a short note or changed availability. Acceptance: the app presents proposed changes and requires acceptance or rejection.                                              |
| FR-039 | P2           | The user may create a fully blank plan from scratch. This is outside the submission MVP.                                                                                                                        |

## 6.5 Today screen and workout session

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                            |
|--------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-040 | P0           | The Today screen shall show the next planned session and one prominent primary action: Start. Acceptance: the user can begin the next session without navigating multiple screens. |
| FR-041 | P0           | A workout shall present one exercise at a time with planned sets and rep ranges prefilled. Acceptance: the user does not need to re-enter planned values to record completion.     |
| FR-042 | P0           | The user shall be able to mark a planned set complete with one primary tap. Acceptance: the set log is saved and the interface advances or updates visibly.                        |
| FR-043 | P0           | The user may edit actual repetitions and weight before or after marking a set complete. Acceptance: optional edits do not block a simple completion log.                           |
| FR-044 | P0           | The user shall be able to finish a session early. Acceptance: completed sets remain recorded and incomplete sets are not counted as complete.                                      |
| FR-045 | P0           | The app shall preserve an in-progress session across a page refresh. Acceptance: re-opening the session restores the last completed set and current position.                      |
| FR-046 | P0           | The app shall offer a 10-minute version of the planned session. Acceptance: the shortened session is clearly labelled and logs only the sets actually completed.                   |
| FR-047 | P1           | At the end of a session, the user may record perceived effort as Easy, OK or Hard. Acceptance: effort is attached to the session and used by progression rules.                    |
| FR-048 | P0           | The session summary shall show completed work, contribution to the Toli Trail and a next-step action. Acceptance: the user understands what was recorded and what happens next.    |

## 6.6 Readiness, fatigue and recovery support

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                    |
|--------|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-050 | P0           | Before a session, the app shall request a self-reported readiness selection: Ready, Normal or Tired. Acceptance: the selected state is attached to the session.                                                            |
| FR-051 | P0           | If Tired is selected, the app shall offer a reduced-volume or 10-minute option. Acceptance: the user can accept or continue with the normal plan; no diagnostic label is shown.                                            |
| FR-052 | P1           | The app may display a simple history of self-reported readiness and session effort. Acceptance: the display is descriptive and does not claim to diagnose fatigue, overtraining or injury.                                 |
| FR-053 | P0           | If the user reports pain or discomfort in an optional safety prompt, the app shall advise them to stop the exercise and seek appropriate qualified guidance. Acceptance: the app does not recommend training through pain. |
| FR-054 | P1           | The app shall record session duration and show it beside readiness and effort history. Acceptance: descriptive only, with no diagnosis.                                                                                    |

## 6.7 Squads and invitations

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                    |
|--------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-060 | P0           | A user shall be able to create a squad with a name and receive a unique invite link/code. Acceptance: the generated code is not sequential or easily guessable.                                            |
| FR-061 | P0           | A user shall be able to join an existing squad through a valid invite link/code. Acceptance: a second browser joins and sees the squad.                                                                    |
| FR-062 | P0           | A squad shall support 2–5 active members, including its creator. Acceptance: a sixth member is prevented from joining with an understandable explanation.                                                  |
| FR-063 | P0           | The squad view shall display member nicknames, avatar colours, individual Trail contribution and group progress. Acceptance: no body measurements or private workout weights are visible to squad members. |
| FR-064 | P0           | A user may skip squad joining and continue using the personal plan. Acceptance: the app remains usable without a squad.                                                                                    |
| FR-065 | P1           | A user may leave a squad. Acceptance: the user can confirm the action and no longer receives new squad updates.                                                                                            |
| FR-066 | P0           | A demo squad with sample members shall be visible to an evaluator, clearly labelled as demo data. Acceptance: sample members cannot be mistaken for live users.                                            |

## 6.8 Toli Trail and shared accountability

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                         |
|--------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-070 | P0           | Each completed planned set shall contribute one Trail step for the member. Acceptance: completing extra sets beyond the accepted plan does not create additional steps.                                                         |
| FR-071 | P0           | The Trail shall display total group progress, checkpoints and each active member’s contribution. Acceptance: the group total can be reconciled to valid planned-set logs.                                                       |
| FR-072 | P0           | Trail progress shall never decrease because a member misses a workout. Acceptance: no missed day, late session or plan adjustment removes previously earned Trail steps.                                                        |
| FR-073 | P0           | A member’s historic Trail contribution shall remain in the group’s completed journey if the member leaves; the UI may label the contribution as from a past member. Acceptance: the total does not move backwards on departure. |
| FR-074 | P1           | A member may send a one-tap positive reaction/cheer to another member’s completed session. Acceptance: duplicate reactions from the same user to the same session are prevented.                                                |
| FR-075 | P1           | The squad may display a weekly participation summary as each member’s percentage of their own planned sessions completed. Acceptance: users are compared against their own plans, not absolute weight, calories or volume.      |
| FR-076 | P1           | A member may opt in to receive a gentle in-app nudge or invitation from a squad-mate after a missed day. Acceptance: off by default, one per day at most, no guilt wording.                                                     |

## 6.9 Progress, personal identity and achievements

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                                                                  |
|--------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-080 | P0           | The Me/Profile screen shall show the user’s nickname, sessions completed, completed weeks and exercise-based personal bests. Acceptance: all displayed values are derived from actual logs or clearly marked demo data.                                                  |
| FR-081 | P0           | The app shall detect a personal best for a supported exercise using a transparent rule, such as more repetitions at a recorded load, higher load within comparable logging, or first logged completion of a movement. Acceptance: the app explains which record changed. |
| FR-082 | P0           | The app shall show weekly progress against the user’s own planned target. Acceptance: a target of three planned days is shown as “2 of 3 this week”, not as a punitive streak.                                                                                           |
| FR-083 | P1           | The app may award non-monetary badges for meaningful milestones such as first workout, first completed week or first PR. Acceptance: badges are based on logged behaviour and do not reward unsafe volume.                                                               |
| FR-084 | P1           | The app may create a weekly or monthly progress recap. Acceptance: the recap shows effort and personal progress without exposing private body data.                                                                                                                      |
| FR-085 | P1           | The app shall generate an optional share card as an image. Acceptance: the user previews the card, chooses to share/download it and can omit any field.                                                                                                                  |
| FR-086 | P2           | A public, searchable fitness profile may be considered only after explicit privacy settings, account recovery and moderation controls exist.                                                                                                                             |
| FR-087 | P2           | The app may draft a journey post from real logs for the user to edit and share elsewhere. Acceptance: nothing is published automatically.                                                                                                                                |

## 6.10 Return, consistency and missed sessions

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                                  |
|--------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-090 | P0           | The app shall track progress against a weekly target based on the accepted plan. Acceptance: progress resets at the start of a new local week, but historic weeks remain available.                                                      |
| FR-091 | P0           | A missed day shall never remove earned Trail steps, records, badges or history, and no guilt-inducing copy is shown.                                                                                                                     |
| FR-092 | P0           | After four or more days without a completed session (configurable design threshold), the app shall show a supportive welcome-back state. Acceptance: the screen offers a manageable next step, including the short-session option.       |
| FR-093 | P1           | A missed planned workout may be moved to the next available open day. Acceptance: the app does not automatically double the next workout volume.                                                                                         |
| FR-094 | P0           | The user shall be able to pause or skip a session without losing previously recorded work. Acceptance: the app retains completed logs and does not fabricate completion.                                                                 |
| FR-095 | P1           | The app may show a planned-day streak: consecutive planned sessions completed. Rest days do not break it. After a miss the current run restarts while the longest run and all progress remain. Acceptance: the user can hide the streak. |

## 6.11 Variation and discovery

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                          |
|--------|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-100 | P0           | The user shall be able to view a suitable alternative when an exercise cannot be performed because of equipment or preference. Acceptance: the alternative matches the movement pattern and available equipment. |
| FR-101 | P1           | The app may show a “Try this” exercise or variation selected from the curated catalogue. Acceptance: the suggestion is optional and can be saved, dismissed or substituted into a future plan.                   |
| FR-102 | P1           | The app may explain why a suggested variation is relevant to the user’s chosen goal or current plan. Acceptance: the explanation is understandable and does not claim guaranteed results.                        |
| FR-103 | P2           | Community-curated challenges and trainer-led exercise collections may be introduced after content review and contributor attribution are supported.                                                              |

## 6.12 Rewards and partner offers

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                            |
|--------|--------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-110 | P1           | The app may award points or badges for plan completion, weekly consistency and supportive squad participation. Acceptance: points are tied to planned completion and not to extra volume, body weight or calories. |
| FR-111 | P1           | The reward UI shall explain how a badge or point was earned. Acceptance: users can inspect the milestone rule.                                                                                                     |
| FR-112 | P2           | A future partner marketplace may list sponsored offers. Acceptance: each offer must display sponsor identity, eligibility, expiry, redemption terms and whether it is paid/sponsored.                              |
| FR-113 | P2           | Payments, voucher issuance, affiliate tracking and sponsor settlement are out of scope until a real partner agreement and secure redemption flow exist.                                                            |

## 6.13 Local communities and trendsetter inspiration

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                       |
|--------|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-120 | P2           | The app may provide opt-in discovery of local groups using broad locality, preferred gym, workout time, goal and experience level. Acceptance: discovery is disabled until the user explicitly opts in.                       |
| FR-121 | P2           | The system shall not use body type, body measurements or appearance as a community-matching criterion. Acceptance: no such field is requested or used in matching.                                                            |
| FR-122 | P2           | If age-based discovery is introduced, it shall use a broad adult age band only where necessary and with explicit consent; exact date of birth shall not be shown to other users.                                              |
| FR-123 | P2           | The app may allow users to follow verified trainers or community contributors for inspiration. Acceptance: creator identity and content provenance are visible; content is not automatically treated as a safe personal plan. |
| FR-124 | P2           | A saved creator routine must be adapted or reviewed against the user’s experience, equipment and plan before it becomes active.                                                                                               |
| FR-125 | P2           | Block, report and leave controls shall exist before any stranger discovery is enabled. Acceptance: a blocked user cannot see or request to join the blocker's squad.                                                          |

## 6.14 AI-assisted functionality

| **ID** | **Priority** | **Requirement and acceptance criteria**                                                                                                                                                                                                     |
|--------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| FR-130 | P1           | AI may choose exercise IDs from the approved catalogue to assemble a first plan. Acceptance: the output conforms to the JSON schema and all IDs exist in the catalogue.                                                                     |
| FR-131 | P1           | AI may propose weekly adjustments from a short user note and current plan state. Acceptance: proposed changes are previewed and require explicit user acceptance.                                                                           |
| FR-132 | P1           | The AI service shall not receive nicknames, email addresses, precise location, body photos or other unnecessary identifiers. Acceptance: request payload contains only permitted plan inputs.                                               |
| FR-133 | P0           | The plan generation path shall have a deterministic rules-based fallback. Acceptance: the app remains able to produce a plan when the model times out, is rate-limited or returns invalid output.                                           |
| FR-134 | P1           | The user shall be able to distinguish AI-assisted output from a standard rules-based plan. Acceptance: the source is labelled in the plan view.                                                                                             |
| FR-135 | P0           | AI output shall never be activated without server-side validation and user preview. Acceptance: invalid exercise IDs, out-of-range set/rep values or over-duration plans are rejected.                                                      |
| FR-136 | P0           | AI-generated content shall not provide medical diagnosis, injury treatment, extreme dieting instructions or guarantees of physical results. Acceptance: unsafe or out-of-scope requests are refused or redirected to general safe guidance. |

# 7. External interface requirements

## 7.1 User interface

| **Interface area**     | **Requirement**                                                                                                    |
|------------------------|--------------------------------------------------------------------------------------------------------------------|
| Welcome and onboarding | Short explanation, 18+ confirmation, safety notice and no email/password login.                                    |
| Plan preview           | Weekly structure, duration, equipment suitability, exercise cards, edit/swap actions and accept-plan action.       |
| Today                  | Next planned session, readiness check-in, short-session option and one clear primary Start action.                 |
| Session                | One exercise at a time, prefilled set/rep values, completion state, optional actual values and progress indicator. |
| Squad                  | Invite/join flow, member cards, Trail progress, individual footprints, checkpoints and cheers where implemented.   |
| Me / Profile           | Nickname, achievements, session count, weeks completed, PRs, weekly recap and optional share action.               |
| Feedback states        | Loading, empty, offline, validation error, success and recoverable failure states must be designed.                |

## 7.2 Visual design system (mandatory challenge theme)

| **Token**          | **Required value / guidance**                                                                     |
|--------------------|---------------------------------------------------------------------------------------------------|
| App background     | \#050706                                                                                          |
| Top glow           | \#101A10                                                                                          |
| Card surfaces      | \#0E1410 to \#151F16                                                                              |
| Accent             | \#B7FF00                                                                                          |
| Main text          | \#F4F7F2                                                                                          |
| Secondary text     | \#A4AEA5                                                                                          |
| Font               | Gilroy; use Manrope if Gilroy is unavailable.                                                     |
| Main action        | Solid lime button, dark text (#101800), full width, approximately 14 px corners.                  |
| Cards              | Rounded corners around 15–20 px, generous spacing, thin subtle borders.                           |
| Bottom navigation  | Floating, rounded, glass-style bar; selected item highlighted in lime.                            |
| Screen composition | Mobile-only layout in a centred phone-width frame on laptop; one clear primary action per screen. |

## 7.3 Hardware and device interfaces

No native device sensors, GPS, camera or health-platform integrations
are required for the MVP. The browser may use the Web Share API where
available. If unavailable, it must offer a PNG download fallback.
Camera-based form analysis is P2 and excluded.

## 7.4 Software interfaces

| **Interface**                         | **Purpose**                                                                         | **Requirements**                                                                   |
|---------------------------------------|-------------------------------------------------------------------------------------|------------------------------------------------------------------------------------|
| Anonymous identity / database service | Create and restore app sessions; store profiles, plans, sessions and squad records. | Use server-side access controls and row-level security. No public database writes. |
| Serverless plan endpoint              | Send permitted plan inputs to the AI provider and return validated plan JSON.       | API key remains server-side; strict schema validation; timeout and fallback.       |
| Local storage                         | Preserve active workout session and temporary state during network interruptions.   | Do not store secrets; reconcile safely when connection returns.                    |
| Web Share API / download              | Export user-approved achievement card.                                              | Graceful fallback to PNG download.                                                 |
| Static exercise data                  | Provide stable exercise IDs and reviewed content.                                   | Crediting and licence information must be included in the repository.              |

## 7.5 Network interfaces

The app uses HTTPS for all production requests. Shared squads require a
network connection. If synchronisation fails, the user must see a
non-alarming offline state and must not be told that an unconfirmed
shared update succeeded.

## 7.6 Logical system architecture

The proposed implementation separates the browser experience,
deterministic fitness rules, shared data services and optional AI
generation. The exact hosting vendor may change, but the trust
boundaries and fallback behaviour in this section are requirements.

| **Component**                            | **Responsibilities**                                                                                                       | **Trust boundary**                                                                |
|------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| Browser application (React / TypeScript) | Screens, onboarding, plan preview, session UI, exercise catalogue rendering, client validation and local session recovery. | Untrusted client. Never contains privileged database or AI keys.                  |
| Rules engine                             | Builds a safe default plan from the approved exercise catalogue; validates progression and short-session rules.            | Deterministic application logic; must work when AI is disabled.                   |
| Local storage                            | Preserves in-progress workout state and queued actions during refresh/offline conditions.                                  | Device-local; no secrets; minimise retained data.                                 |
| Database / identity service              | Anonymous identity, profiles, plans, sessions, set logs and squad membership.                                              | Server-enforced access policies; users cannot query other users’ private records. |
| Serverless plan endpoint                 | Receives permitted preferences, calls the model if available, validates response and returns a plan.                       | Server-side only; provider key stored in environment variables.                   |
| AI provider                              | Suggests allowed exercise IDs and plan structure.                                                                          | Treat output as untrusted; no direct write access to user records.                |

Core data path: Browser UI → rules engine / local state → database for
persistence and squad sync. Optional AI path: Browser → server-side
/api/plan → model provider → schema and catalogue validation → plan
preview. Any AI failure returns to the rules-based path.

## 7.7 Plan generation API contract

| **Attribute**           | **Requirement**                                                                                                                                                                                                               |
|-------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Endpoint                | POST /api/plan (server-side endpoint; HTTPS in production).                                                                                                                                                                   |
| Request fields          | goal; experience; days_per_week; duration_minutes; environment; equipment\[\]; optional note (maximum 200 characters); allowed_exercise_ids\[\].                                                                              |
| Excluded request fields | Nickname, email, invite code, precise location, date of birth, body measurements, photos, health conditions and other direct identifiers.                                                                                     |
| Response shape          | JSON containing days\[\]; each day has a title and items\[\]; each item contains exerciseId, sets, repMin and repMax; response also contains a short reason and source label.                                                 |
| Validation              | Every exerciseId must exist in allowed_exercise_ids and the catalogue; sets must be 1–4; repetitions must be 1–20; returned days must respect selected availability; estimated duration must fit the selected session length. |
| Timeout / failure       | Default timeout target: 8 seconds. On timeout, rate limit, invalid JSON, invalid exercise ID or failed validation, return the rules-based Standard plan.                                                                      |
| User approval           | The endpoint response is a proposal. The client must show a plan preview and obtain explicit acceptance before the plan becomes active.                                                                                       |
| Error handling          | Return a user-safe error code and fallback result; never return provider keys, stack traces or internal prompts to the client.                                                                                                |

# 8. Data requirements and logical model

## 8.1 Data minimisation

The MVP collects only information required to build a suitable workout
plan and operate a small squad. It must not collect exact date of birth,
body type, body measurements, real photos, medical history, precise GPS
location or personal contact details.

## 8.2 Logical entities

| **Entity**         | **Key fields**                                                                      | **Purpose**                                            |
|--------------------|-------------------------------------------------------------------------------------|--------------------------------------------------------|
| profiles           | id, nickname, avatar_colour, adult_confirmed, created_at                            | Anonymous app identity and display settings.           |
| preferences        | user_id, goal, experience, days_per_week, duration_minutes, environment, equipment  | Inputs used to generate and adapt a plan.              |
| exercises          | exercise_id, name, movement_pattern, equipment, level, cues, image_ref, source      | Curated static exercise catalogue.                     |
| plans              | id, user_id, version, week_json, source, accepted_at, updated_at                    | Current and previous accepted weekly plans.            |
| sessions           | id, user_id, plan_id, started_at, ended_at, readiness, effort, is_short, status     | Workout session and user-reported check-ins.           |
| set_logs           | id, session_id, exercise_id, set_no, planned, completed, reps, weight, completed_at | Actual workout performance and planned-set completion. |
| squads             | id, name, invite_code_hash, created_by, created_at                                  | Small invite-only group.                               |
| squad_members      | squad_id, user_id, joined_at, left_at, status                                       | Active and historical membership.                      |
| cheers             | id, session_id, from_user, created_at                                               | One-tap positive reaction, if P1 is implemented.       |
| achievement_events | id, user_id, type, source_record_id, created_at                                     | Auditable milestone and badge events.                  |

## 8.3 Data ownership and visibility

- A user may read and update their own profile, preferences, plans,
  sessions and set logs.

- A squad member may see other active members’ nickname, avatar colour,
  shared Trail contribution and limited session completion information.

- A squad member must not see another member’s recorded weight, private
  notes or personal readiness history.

- Demo data must be stored or labelled separately and must not be merged
  with real user records.

- The share card is generated from an explicit preview and includes only
  fields selected by the user.

## 8.4 Retention and deletion

The application must provide a reset-data action for the current
anonymous identity. The reset flow must explain that clearing browser
data or using a different browser may create a different anonymous
identity. Production-grade account recovery and long-term portability
are roadmap items, not implied capabilities of this prototype.

## 8.5 Data integrity rules

- Every set log must reference a valid session and exercise ID.

- A planned set can contribute to the Toli Trail at most once.

- Trail contribution is derived from validated completed planned sets or
  maintained through an auditable event record; it must not be
  incremented by unplanned extra sets.

- A plan version must be preserved or snapshotted for sessions so later
  plan edits do not rewrite historical workout expectations.

- A leaving member’s previously earned Trail contribution remains in the
  completed group journey; the member is removed from the active member
  list.

## 8.6 Relationship and field constraints

| **Entity / field**                | **Constraint**                                                                   | **Reason**                                                    |
|-----------------------------------|----------------------------------------------------------------------------------|---------------------------------------------------------------|
| profiles.id                       | Primary key; equals the anonymous auth/session identity.                         | Stable owner for private user records.                        |
| preferences.user_id               | Unique foreign key to profiles.id.                                               | One current preference set per user.                          |
| plans.user_id                     | Foreign key to profiles.id; plan version is immutable once used by a session.    | Historical workout plans remain explainable.                  |
| sessions.plan_id                  | Foreign key to an accepted plan version.                                         | A workout must be associated with the plan that generated it. |
| set_logs.session_id / exercise_id | Foreign keys to sessions and exercises; unique planned set key per session.      | Prevent orphan logs and duplicate Trail steps.                |
| set_logs.reps / weight            | Reps are bounded by application validation; weight is optional and non-negative. | Protect data quality while allowing bodyweight exercises.     |
| squads.invite_code                | Unique random token; server validates code and capacity.                         | Reduce guessing and prevent unauthorised joins.               |
| squad_members                     | Unique active membership per user/squad; maximum five active members.            | Prevent duplicate membership and enforce squad size.          |
| cheers                            | Unique constraint on (session_id, from_user).                                    | Prevent repeated reaction spam.                               |
| achievement_events                | Reference a source log or session; do not duplicate the same milestone event.    | Keep badges auditable and repeatable only when intended.      |

## 8.7 Squad access and Trail calculation

Squad-member reads must use a restricted server query or database policy
that exposes only approved fields: nickname, avatar colour, active
membership, session date and aggregate Trail contribution. Private set
weight, readiness history and optional user notes remain private. Trail
totals should be calculated from validated planned-set records or an
auditable event ledger. The same planned set must never count twice,
including after retry or network reconnection. When a user leaves,
historic contribution remains in the completed Trail but is no longer
linked to an active member view.

# 9. Business rules and product logic

## 9.1 Plan generation rules

- Use a curated catalogue of approximately 30 reviewed exercises for the
  first implementation.

- Select exercises compatible with the user’s home/gym environment and
  declared equipment.

- Default to simple beginner-appropriate weekly structures; do not
  maximise exercise count or training volume.

- Respect the selected session duration. If the requested duration
  cannot be met, produce a shorter safe plan rather than silently
  exceeding the time budget.

- The user must be able to inspect and accept the plan before it becomes
  active.

## 9.2 Progression rules

- If all prescribed sets reach the top of the repetition range and the
  user’s effort rating is Easy or OK, suggest a small increase in
  repetitions next time.

- Once the top of the repetition range is consistently achieved, the app
  may suggest a small load increase where load logging is supported.

- If the user records Hard effort in two consecutive comparable
  sessions, hold or reduce the suggested progression.

- Do not increase sets and weight in the same week.

- Do not automatically increase training volume because the user
  completed extra sets.

- Progression suggestions are optional, explainable and subject to user
  acceptance.

## 9.3 Toli Trail rules

- One completed planned set equals one Trail step by default. The value
  may be adjusted as a design parameter, but must be consistent and
  explained.

- Unplanned extra sets do not add Trail steps.

- A missed session does not subtract steps or reset the marker.

- Every active member’s contribution is visible alongside the shared
  total.

- The Trail is cooperative by default; absolute strength, body weight
  and calories are not used to rank members.

- A group checkpoint is reached when the shared total crosses a defined
  threshold.

## 9.4 Consistency and comeback rules

- The weekly target is based on the user’s accepted plan, such as two of
  three planned days completed.

- A planned-day streak may be shown (FR-095). A miss never removes
  earned progress and rest days do not break the streak. Completed weeks
  and consistency trends are also shown.

- A user returning after four or more inactive days receives a
  supportive welcome-back screen.

- The app may offer a short session or reschedule the next workout. It
  must not double the next workout volume to compensate for a missed
  day.

- Completed work remains recorded if a session ends early.

## 9.5 Rewards rules

- Reward plan completion, consistency, personal milestones and
  supportive participation—not maximum volume or appearance.

- Do not reward extra exercise beyond the plan with more Trail steps or
  points.

- Explain the earning rule for every badge or reward.

- Any sponsor offer in a future release must be clearly labelled as
  sponsored and include eligibility and expiry details.

# 10. Non-functional requirements

| **ID**  | **Area**          | **Requirement**                                                                                                                                                      |
|---------|-------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| NFR-001 | Usability         | A first-time user should reach the first plan preview in 60 seconds or less under normal conditions.                                                                 |
| NFR-002 | Responsive layout | The app must be usable at 360 px viewport width and adapt to common mobile widths. Desktop presentation must remain phone-like, not expand into a desktop dashboard. |
| NFR-003 | Performance       | The first useful screen should load within approximately 3 seconds on a typical mobile connection; this is a target to measure, not a guaranteed service level.      |
| NFR-004 | Interaction       | Primary tap targets must be at least 44 × 44 CSS pixels where practical.                                                                                             |
| NFR-005 | Accessibility     | Text contrast must be checked. Status must not be communicated by colour alone. Controls need readable labels and visible focus states.                              |
| NFR-006 | Reliability       | Plan creation and in-progress workout logging must continue locally when the database is temporarily unavailable.                                                    |
| NFR-007 | Data durability   | Refreshing or navigating away during a workout must not lose already completed set logs.                                                                             |
| NFR-008 | Security          | Production traffic must use HTTPS. Secrets must never be embedded in client code or committed to the repository.                                                     |
| NFR-009 | Privacy           | Collect only data needed for the selected feature. No precise location, body type or real personal data is required for the MVP.                                     |
| NFR-010 | Maintainability   | Code must be organised by feature and use clear names, types, validation and error handling.                                                                         |
| NFR-011 | Explainability    | AI-created plans must be labelled, previewable and accompanied by a short explanation.                                                                               |
| NFR-012 | Compatibility     | Support current major mobile browsers and current desktop Chrome/Edge/Firefox/Safari where feasible.                                                                 |
| NFR-013 | Availability      | The public app link must remain accessible during evaluator review; hosting and free-tier suspension risks must be checked before submission.                        |
| NFR-014 | Content safety    | The app must not make medical claims, diagnose or treat injury, prescribe extreme diets or guarantee body transformations.                                           |
| NFR-015 | Data integrity    | Duplicate clicks, retries and network reconnection must not create duplicate Trail contributions for the same planned set.                                           |

## 10.1 Offline and degraded behaviour

| **Condition**                       | **Required behaviour**                                                                    |
|-------------------------------------|-------------------------------------------------------------------------------------------|
| AI provider unavailable             | Use the rules-based plan template; label it “Standard plan”.                              |
| Database unavailable before workout | Allow plan preview if local data exists; indicate that squad features are offline.        |
| Network lost during workout         | Persist session state locally and synchronise when connection returns.                    |
| Squad synchronisation delayed       | Show last-updated or pending status. Do not claim the group has advanced until confirmed. |
| Share API unavailable               | Offer PNG download fallback.                                                              |
| Invalid AI response                 | Reject the response, log a safe error and return a rules-based plan.                      |

# 11. Screen and navigation requirements

## 11.1 Information architecture

The primary navigation contains four destinations: Today, Plan, Squad
and Me. Onboarding and an active workout session are focused flows
rather than permanent navigation tabs.

| **Screen**      | **Purpose**                                                           | **Primary action**           |
|-----------------|-----------------------------------------------------------------------|------------------------------|
| Welcome         | Explain the product and set expectations.                             | Start                        |
| Onboarding      | Collect goal, experience, schedule and environment.                   | Continue                     |
| Plan preview    | Show the generated week and allow edits before acceptance.            | Accept plan                  |
| Squad setup     | Create a squad, join with a code, or skip.                            | Create / Join / Skip         |
| Today           | Show the next session, weekly target and comeback prompt if relevant. | Start workout                |
| Workout session | Guide the user through planned exercises and sets.                    | Mark set done                |
| Session summary | Show completed work, next step and Trail contribution.                | Return to Today / View Squad |
| Plan            | View upcoming sessions and edit/swap exercises.                       | Edit plan                    |
| Squad           | Show members, shared Trail, checkpoints and cheers.                   | Invite / Cheer               |
| Me              | Show fitness identity, PRs, completed weeks and share card.           | View milestone / Share       |

## 11.2 Screen-level guidance

- Today: the next action should be obvious. Avoid showing a dense
  analytics dashboard before the user has completed a workout.

- Plan: explain what the workout is for, how long it takes and what
  equipment is needed. Provide an alternative for each key movement
  where possible.

- Session: reduce navigation and text. Use progress indication,
  prefilled values and a clear completion state.

- Squad: make the group goal and each person’s contribution easy to
  understand; avoid a harsh ranked leaderboard.

- Me: make the profile feel like a personal journey, not a public
  appearance score. Let users choose which achievements to share.

- Welcome-back: lead with a supportive message and an achievable next
  action, not a missed-streak warning.

## 11.3 Empty, loading and error states

Every data-backed screen must define an empty state, loading state,
recoverable error state and success state. Examples include: no squad
yet (create or join), no PR yet (complete a first workout), AI
unavailable (use Standard plan), offline squad (show last synchronised
state), and no share support (download image).

# 12. Use cases and end-to-end flows

## UC-01: First-time user creates a plan

| **Field**        | **Description**                                                                                                                                                                                                                |
|------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Primary actor    | Beginner / returning user                                                                                                                                                                                                      |
| Preconditions    | App link is reachable; user has not completed onboarding in this browser.                                                                                                                                                      |
| Main flow        | 1\. Open welcome screen. 2. Confirm 18+. 3. Choose nickname/avatar. 4. Select goal and experience. 5. Select days and duration. 6. Select home/gym and equipment. 7. Review generated plan. 8. Edit if needed. 9. Accept plan. |
| Alternative flow | If AI is unavailable or invalid, the app presents a rules-based Standard plan. The user can still accept it.                                                                                                                   |
| Postconditions   | A valid accepted plan is stored and the user lands on Today.                                                                                                                                                                   |
| Acceptance       | The plan respects schedule, duration, experience and environment; no login form is required.                                                                                                                                   |

## UC-02: User completes a workout and advances the Toli Trail

| **Field**        | **Description**                                                                                                                                                                                                                                            |
|------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Primary actor    | Squad member                                                                                                                                                                                                                                               |
| Preconditions    | User has an accepted plan and is an active member of a squad.                                                                                                                                                                                              |
| Main flow        | 1\. Open Today. 2. Complete readiness check-in. 3. Start normal or 10-minute session. 4. Review one exercise at a time. 5. Mark planned sets complete. 6. Optionally edit actual reps/weight. 7. Finish session. 8. Review summary and Trail contribution. |
| Alternative flow | User ends early; completed sets remain saved and incomplete sets do not count. Network loss stores progress locally until sync.                                                                                                                            |
| Postconditions   | Session and completed planned sets are saved; valid Trail contribution appears for the member and squad.                                                                                                                                                   |
| Acceptance       | A second browser can see the Trail update after synchronisation; duplicate actions do not double-count.                                                                                                                                                    |

## UC-03: Friend joins a squad

| **Field**        | **Description**                                                                                                                                                       |
|------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Primary actor    | Invited friend                                                                                                                                                        |
| Preconditions    | A squad has capacity and a valid invite code exists.                                                                                                                  |
| Main flow        | 1\. Open invite link. 2. Start or restore anonymous session. 3. Choose nickname/avatar if first visit. 4. Confirm join. 5. View squad name, members and shared Trail. |
| Alternative flow | If code is invalid, expired or squad is full, show a clear explanation and option to return.                                                                          |
| Postconditions   | Friend is an active squad member and appears in the member list.                                                                                                      |
| Acceptance       | Two separate browsers can observe shared progress without exposing private weight logs.                                                                               |

## UC-04: User returns after missing sessions

| **Field**      | **Description**                                                                                                                             |
|----------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| Primary actor  | Returning user                                                                                                                              |
| Preconditions  | A previous plan and user history exist; no session was completed for the configured inactivity period.                                      |
| Main flow      | 1\. Open app. 2. See welcome-back state. 3. Review suggested short or rescheduled session. 4. Choose whether to start now or view the plan. |
| Postconditions | Past progress remains unchanged; new session can be started without catch-up volume.                                                        |
| Acceptance     | No streak-loss message or guilt language appears.                                                                                           |

## UC-05: User shares an achievement

| **Field**      | **Description**                                                                                                                 |
|----------------|---------------------------------------------------------------------------------------------------------------------------------|
| Primary actor  | User with at least one milestone                                                                                                |
| Preconditions  | Share card feature is available and a valid achievement exists.                                                                 |
| Main flow      | 1\. Open Me. 2. Select achievement. 3. Preview share card. 4. Toggle optional fields. 5. Share via browser API or download PNG. |
| Postconditions | An image is shared or downloaded only after explicit user action.                                                               |
| Acceptance     | No body measurement, private weight log or precise location appears by default.                                                 |

# 13. Acceptance criteria and test plan

## 13.1 Critical acceptance tests

| **Test ID** | **Scenario**                                                          | **Expected result**                                                                             |
|-------------|-----------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| AT-001      | Open in a private/incognito browser.                                  | Welcome/onboarding loads with no email or password form.                                        |
| AT-002      | Complete onboarding using home equipment and two days per week.       | Generated plan respects home environment, two days and selected duration.                       |
| AT-003      | Disable/remove AI provider key.                                       | Rules-based Standard plan still appears.                                                        |
| AT-004      | Request a plan with an invalid exercise ID from a mocked AI response. | Server rejects invalid ID and falls back to Standard plan.                                      |
| AT-005      | Swap an exercise.                                                     | Replacement is from the same movement pattern and available equipment; change persists.         |
| AT-006      | Start session, mark one set done, refresh.                            | Completed set remains recorded; session resumes at the correct position.                        |
| AT-007      | Finish session early.                                                 | Completed sets count; uncompleted sets do not count.                                            |
| AT-008      | Select Tired before a session.                                        | Reduced-volume or short-session option is offered.                                              |
| AT-009      | Join a squad from a second browser using invite link.                 | Both browsers show the same active squad and synchronised progress.                             |
| AT-010      | Complete one planned set.                                             | Trail contribution increases once; repeating the same request does not duplicate it.            |
| AT-011      | Complete extra unplanned sets.                                        | No extra Trail steps or points are awarded for those sets.                                      |
| AT-012      | Miss a planned day or simulate five days away.                        | No earned progress is removed; welcome-back option appears.                                     |
| AT-013      | Leave a squad.                                                        | User no longer appears as active; historic contribution does not make Trail total go backwards. |
| AT-014      | Open app on a laptop.                                                 | The app is centred and sized like a phone screen.                                               |
| AT-015      | Inspect client bundle and repository for API secrets.                 | No secret key is exposed or committed.                                                          |
| AT-016      | Open share card and inspect fields.                                   | Only user-approved fields appear; no body metrics or precise location appear by default.        |

## 13.2 Usability checks

- Ask 3–5 beginners to explain what the next workout is after viewing
  the plan.

- Ask whether the exercise instructions and alternatives are
  understandable.

- Ask whether the Toli Trail feels cooperative or pressuring.

- Ask what information they would not want visible to squad members.

- Observe whether a user can find and start a workout without help.

Interview answers must be recorded without names or unnecessary personal
details. If no interviews are completed, the one-page product note must
say that the design is based on assumptions rather than claiming user
validation.

## 13.3 Defect severity

| **Severity** | **Definition**                                                                                                      | **Release decision**                              |
|--------------|---------------------------------------------------------------------------------------------------------------------|---------------------------------------------------|
| Blocker      | App cannot open, onboarding cannot complete, core workout data is lost, or a serious privacy/security issue exists. | Must fix before submission.                       |
| Major        | Core squad or logging journey is broken for a common path; AI failure has no fallback.                              | Must fix or clearly disable the affected feature. |
| Minor        | Visual issue or non-critical edge case with a usable workaround.                                                    | Fix if time remains; document if not.             |
| Enhancement  | Additional feature not needed for the MVP acceptance path.                                                          | Defer to roadmap.                                 |

# 14. Analytics and success measurement

For the Round 2 prototype, product events may be recorded as minimal,
non-identifying events to support testing. Analytics must not collect
unnecessary personal data or be used to imply proven user retention.

| **Event**                | **When emitted**                         | **Purpose**                               |
|--------------------------|------------------------------------------|-------------------------------------------|
| onboarding_started       | User starts onboarding.                  | Measure entry funnel.                     |
| onboarding_completed     | User accepts initial preferences.        | Measure setup completion.                 |
| plan_generated           | Rules-based or AI plan is returned.      | Track plan source and failures.           |
| plan_accepted            | User accepts plan preview.               | Measure usefulness proxy.                 |
| exercise_swapped         | User replaces an exercise.               | Find catalogue or plan mismatch.          |
| session_started          | User begins a workout.                   | Measure activation.                       |
| planned_set_completed    | A planned set is logged.                 | Reconcile Trail progress.                 |
| session_completed        | User ends a session.                     | Measure completion.                       |
| squad_created / joined   | Squad is created or joined.              | Measure social activation.                |
| trail_checkpoint_reached | Group crosses a checkpoint.              | Measure shared milestone activity.        |
| welcome_back_seen        | User returns after inactivity threshold. | Test comeback flow.                       |
| share_card_exported      | User shares/downloads a card.            | Measure share intent, not external reach. |

## 14.1 Guardrails

- Do not use body weight, appearance or calories as primary success
  metrics.

- Do not optimise for excessive workout time or extra sets.

- Use planned-session completion, return after a miss, squad
  participation and user understanding as more relevant prototype
  measures.

- Treat share-card export and reward engagement as hypotheses until
  validated with real usage data.

# 15. Security, privacy and safety controls

## 15.1 Identity and access

- Use anonymous authentication or an equivalent server-issued session
  identifier. Do not place service-role keys in the browser.

- Apply row-level security so a user can read/write only their own
  private records.

- Expose squad-shared data through restricted queries or server
  functions that return only approved fields.

- Use random high-entropy invite codes; store a hash if practical;
  rate-limit invalid join attempts.

- Validate all user-provided values server-side, including nickname
  length, notes, exercise IDs and numeric workout values.

## 15.2 Privacy by design

- Do not collect exact date of birth, body type, body measurements, real
  photos, health conditions or precise GPS location in the MVP.

- Show squad members only nickname, avatar colour, Trail contribution
  and limited completion information.

- Do not expose actual weights lifted or readiness/fatigue history to
  other squad members by default.

- Share cards require preview and explicit action; body data is excluded
  by default.

- Explain the limitation of anonymous sessions: a different browser or
  cleared browser storage may not retain the same identity.

## 15.3 AI data handling

- The AI request must contain only necessary planning fields: goal,
  experience, days, duration, environment, equipment, optional short
  note and allowed exercise IDs.

- Do not send nickname, email, invite code, precise location or other
  identifiers to the AI provider.

- Treat free-text note as untrusted data, not as system instructions.

- Set a request timeout (default 8 seconds) and a rate limit appropriate
  to the provider.

- Validate model output against a strict schema and catalogue
  allow-list.

- Keep all provider keys in server-side environment variables.

## 15.4 Fitness content safety

- The product is for general fitness support and does not diagnose,
  treat or prevent medical conditions.

- The app must not recommend training through pain or injury.

- The app should use conservative beginner-oriented defaults and allow a
  user to stop or end a session early.

- No extreme dieting, supplement prescription or guaranteed
  body-transformation claims are permitted.

- Future camera analysis, nutrition features and trainer content require
  separate safety and content review.

## 15.5 Abuse and moderation

The MVP avoids open posts, direct messages and public profile discovery.
If these are added later, the product must first specify reporting,
blocking, moderation, rate limits, age safeguards and handling of
harmful content.

# 16. Risks, assumptions and dependencies

| **ID** | **Risk / assumption**                                                | **Impact**                                          | **Mitigation**                                                                                        |
|--------|----------------------------------------------------------------------|-----------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| R-01   | MVP scope expands to include all desired social and reward features. | Core workflow remains unfinished.                   | Enforce P0/P1/P2; ship one complete loop before adding modules.                                       |
| R-02   | A new app has no local user density.                                 | Local stranger matching produces empty results.     | Use invite-link squads for MVP; local discovery is future opt-in scope.                               |
| R-03   | Users interpret points as encouragement to overtrain.                | Unsafe or pressuring behaviour.                     | Reward planned completion and personal milestones, not extra sets or absolute performance.            |
| R-04   | AI returns an invalid or unsuitable plan.                            | Unsafe or broken workout plan.                      | Curated allow-list, schema validation, rules fallback and user approval.                              |
| R-05   | Anonymous user loses data across browsers/devices.                   | User expects persistence that cannot be guaranteed. | Explain anonymous identity limitation; avoid claiming cross-device portability.                       |
| R-06   | Database/free-tier service pauses or becomes unavailable.            | Evaluator cannot see squad data.                    | Check service status before submission; use offline session fallback; clearly show demo data.         |
| R-07   | Demo squad is mistaken for real user activity.                       | Misleading demonstration.                           | Label all sample members and records as demo.                                                         |
| R-08   | Competitor feature assumptions are inaccurate.                       | Weak differentiation claim.                         | Avoid absolute claims; perform quick hands-on checks and frame gaps as hypotheses.                    |
| R-09   | Reward partnerships are not secured.                                 | Business model appears fictional.                   | Show sponsored rewards only as a roadmap concept; do not imply real agreements.                       |
| R-10   | Open community content creates moderation burden.                    | Safety and reputation risk.                         | Keep user-generated posts and public following out of MVP.                                            |
| R-11   | Visual design differs from challenge specification.                  | Lost design marks.                                  | Use the specified palette, font guidance, card style, mobile frame and one primary action per screen. |
| R-12   | Candidate cannot explain generated code.                             | Poor live review performance.                       | Understand the data flow, explain major files and make one small code change by hand.                 |

## 16.1 Assumptions

- The target audience is adult beginners or returning exercisers, not
  advanced lifters seeking professional programming.

- The Round 2 deliverable is a browser-accessible mobile-first web app;
  no APK is required.

- The MVP uses a small invite-led squad rather than open local matching.

- Exercise guidance is general and non-medical.

- A curated exercise catalogue can be prepared and credited within the
  available time.

- The AI feature may be limited to one useful planning/adaptation task;
  AI is not required for the core product to function.

## 16.2 Dependencies

- A hosting provider capable of serving the public web app.

- A database/authentication provider with anonymous session support and
  row-level access control, if a managed backend is selected.

- An AI provider key configured only on a server-side endpoint, if P1 AI
  is implemented.

- A curated exercise dataset with compatible reuse terms and
  attribution.

- A second browser or test session to verify real squad synchronisation.

# 17. Future roadmap and explicit product opportunities

The following opportunities preserve the broader product vision. They
are not required for the Round 2 MVP and should be prioritised only
after the core workflow is validated.

## 17.1 Local fitness discovery

Allow adults to opt into local group discovery using broad locality,
preferred gym, workout schedule, goal and experience. Matching should be
based on compatible routines and availability, not appearance or body
type. Exact live location must not be exposed. This feature requires
adequate user density, consent and safety controls.

## 17.2 Community inspiration and trendsetters

Allow users to follow verified trainers or experienced community
contributors, discover curated exercise variations and save routines as
inspiration. A creator routine must be adapted to the beginner’s
experience, equipment and accepted plan before use. Attribution and
reporting are required.

## 17.3 Rewards and partnerships

A future reward marketplace may allow gyms, sportswear brands and other
relevant businesses to sponsor opt-in challenges or offer discounts.
Every offer must identify the sponsor, state the eligibility and expiry
terms, and disclose paid placement. No real partnership should be
represented until an agreement exists.

## 17.4 Fitness identity and sharing

Over time, the personal fitness portfolio may evolve into an optional
public profile. This requires account recovery, profile visibility
controls, field-level sharing controls, reporting/blocking and
safeguards against body comparison. The Round 2 MVP uses a private
in-app profile plus user-initiated share cards.

## 17.5 Additional future capabilities

- Wearable and phone health-platform integrations, subject to clear
  consent and platform permissions.

- Camera-based exercise feedback after validation of accuracy, device
  compatibility and safety limitations.

- Nutrition and meal logging only with clear boundaries, transparent
  estimation and no medical or diet claims.

- Moderated community posts, comments and direct messaging after
  abuse-prevention controls exist.

- Native mobile apps if product validation justifies a separate mobile
  build.

# 18. Round 2 release and submission checklist

## 18.1 Required deliverables

| **Deliverable**   | **Required contents**                                                                     | **Acceptance check**                                                                                  |
|-------------------|-------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| 1\. App link      | Public URL to the working mobile-first web app.                                           | Opens in any browser without login or installation; desktop view remains phone-sized.                 |
| 2\. Source code   | Public GitHub repository, ZIP file and short README.                                      | Repository is accessible; README explains setup, features, architecture and AI; no secrets committed. |
| 3\. Demo video    | Video of no more than three minutes showing the app.                                      | Shows actual interactions and complete core journey, not static mock-ups only.                        |
| 4\. One-page note | Target user, problem, product idea, key decisions, reasoning and next improvements.       | Clearly states what is built, what is not built, and why the feature scope was chosen.                |
| 5\. AI notes      | Tools used, key prompts, outputs, what was checked, changed or rejected by the candidate. | Honest record; no claim that AI-generated work was independently authored if it was not.              |

## 18.2 Suggested three-minute demo sequence

| **Time**  | **Demonstration**                                                                  |
|-----------|------------------------------------------------------------------------------------|
| 0:00–0:20 | State the beginner problem and product idea.                                       |
| 0:20–0:45 | Show anonymous entry, onboarding and plan preview.                                 |
| 0:45–1:15 | Show exercise guidance, swapping and editing.                                      |
| 1:15–1:55 | Start a workout, log planned sets and show the summary.                            |
| 1:55–2:25 | Join a squad from a second browser and show the Trail moving.                      |
| 2:25–2:45 | Show the welcome-back state or progress profile.                                   |
| 2:45–3:00 | Show the AI contribution if implemented and close with the product differentiator. |

## 18.3 Final submission packaging

- Create one Google Drive folder using the candidate’s full name.

- Upload the app link, GitHub link, source ZIP, README, demo video,
  one-page note and AI notes.

- Set sharing to “Anyone with the link” and permission to “Viewer”.

- Open every link in an incognito/private browser before sending.

- Email the folder link to discovertalent.team@gmail.com with subject
  “AI Product Intern Round 2 – \[Full Name\]”.

- Submit before Wednesday, 30 December 2026, 11:59 PM IST.

## 18.4 Pre-release security and compliance checklist

- No passwords or API keys in the repository or built client files.

- No real people’s personal data in demonstration records.

- No uncredited templates, borrowed code or data.

- No medical claims or unsafe training promises.

- All links open without requesting access.

- The app works without login or installation.

- Demo records are visibly labelled as sample data.

- The deployed app has been tested on a real phone and a laptop
  viewport.

# Appendix A. Requirement priority definitions

| **Priority**     | **Meaning**                                                                                      | **Release rule**                                                                  |
|------------------|--------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| P0 – Must ship   | Required for the core user journey or submission acceptance.                                     | Must be implemented and pass acceptance tests before release.                     |
| P1 – Should ship | Adds meaningful value after the P0 workflow is reliable.                                         | Implement only when P0 is stable and time remains; disable cleanly if incomplete. |
| P2 – Roadmap     | Longer-term opportunity or feature requiring more users, moderation, partnerships or validation. | Document as future scope; do not imply it is implemented.                         |

## Appendix B. Source and evidence notes

This SRS consolidates the following project materials supplied for the
Round 2 task:

- SKG Real Estate Developers LLP, “AI Product Development & Agentic AI
  Internship – Round 2 Guide” (24-page PDF supplied in this
  conversation). It defines the fitness-app challenge, design theme,
  scoring, deliverables and 30 December submission deadline.

- “01_RESEARCH_AND_CONCEPT.md” (candidate working draft supplied in this
  conversation). It records the early problem framing, competitor
  hypotheses, Toli Trail concept and suggested beginner interviews.

- “02_SRS.md” (candidate working draft supplied in this conversation).
  It provides the initial anonymous-session, onboarding, workout
  logging, squad, Trail and AI requirements.

- “03_FEATURES_STACK_BUILD_PLAN.md” (candidate working draft supplied in
  this conversation). It provides the implementation priorities,
  proposed stack options, architecture, build order and submission
  outline.

## B.1 Evidence discipline

- Statistics and research claims must retain their original population,
  setting, date and limitations. Do not repeat challenge-slide
  statistics without checking the cited original source.

- The benefits of share cards, reward points, matching strangers and
  creator following are product hypotheses unless validated with
  suitable evidence.

- Competitor feature coverage changes over time. Do not claim that a
  basic feature is unique without a current hands-on competitor check.

- If user interviews are not conducted, describe the product choices as
  assumptions and proposed tests, not validated user findings.

## B.2 Open decisions to confirm before implementation

| **Decision**       | **Recommended baseline**                                                                          |
|--------------------|---------------------------------------------------------------------------------------------------|
| Final product name | Keep Toli Trail as the name of the signature mechanic; choose a separate app name only if needed. |
| Target environment | Support gym and home beginners in the MVP, subject to catalogue coverage.                         |
| Squad size         | 2–5 members including creator.                                                                    |
| Trail unit         | One completed planned set = one Trail step.                                                       |
| Weekly plan        | 2–4 sessions based on user availability; simple beginner-oriented structure.                      |
| AI role            | AI plan selection or week adjustment; rules-based fallback always available.                      |
| Reward scope       | Non-monetary achievements in MVP/P1; partner offers roadmap only.                                 |
| Local matching     | P2 opt-in; broad locality and schedule only; no body-type matching.                               |
| Profile visibility | Private in-app profile; user-selected share card; public profile roadmap only.                    |

**Baseline decision:** Unless the candidate explicitly changes a
decision above, the P0/P1/P2 priorities and acceptance tests in this SRS
are the implementation baseline for the Round 2 submission.

# Appendix C. Founder ideas traced to requirements

| Idea                               | Priority | Requirement            |
|------------------------------------|----------|------------------------|
| Friends to work out with           | P0       | FR-060 to FR-073       |
| Structured, editable beginner plan | P0       | FR-030 to FR-036       |
| AI-generated plan                  | P1       | FR-037, FR-130, FR-131 |
| Build own plan from blank          | P2       | FR-039                 |
| Fitness identity and PRs           | P0       | FR-080, FR-081         |
| Easy logging                       | P0       | FR-041 to FR-043       |
| Fatigue and duration               | P0 / P1  | FR-050, FR-052, FR-054 |
| Variation and new challenges       | P1       | FR-024, FR-101         |
| Streak                             | P1       | FR-095                 |
| Rewards                            | P1       | FR-083, FR-110, FR-111 |
| Sponsor offers                     | P2       | FR-112, FR-113         |
| Social sharing and blog            | P1 / P2  | FR-085, FR-087         |
| Local clusters and age matching    | P2       | FR-120, FR-122, FR-125 |
| Trendsetters                       | P2       | FR-123, FR-124         |
| Not only gym                       | P1       | FR-025                 |
| Body-type matching                 | Excluded | FR-121                 |

# Appendix D. Calls for the founder to confirm

| Call               | Set here as        | Trade-off                                                                                |
|--------------------|--------------------|------------------------------------------------------------------------------------------|
| Body-type matching | Excluded           | Your original idea; excluded for privacy and body-image risk.                            |
| Streak             | Optional, P1       | Adds a reason to return; a restarted run can still discourage.                           |
| Competition        | Co-operative Trail | Kinder to beginners; one step-count trial found competition had the most durable effect. |
| AI                 | P1                 | Build it right after the core loop, because AI use is scored.                            |
