# Supabase Database & Security Guide

- [schema.sql](schema.sql) — creates all 10 tables, triggers, Row-Level Security (RLS) policies, and server functions (`SECURITY DEFINER`).
- [tests/rls_tests.sql](tests/rls_tests.sql) — verifies isolation between users, unique planned sets, Trail immutability, max 5 members, and anonymized retention on leave/reset.

## Setup
1. Create a Supabase project and enable **Anonymous Sign-Ins** (`Authentication → Providers → Anonymous Sign-Ins`).
2. Paste `supabase/schema.sql` into the **SQL Editor** and run it.
3. Paste `supabase/tests/rls_tests.sql` into the **SQL Editor** and run it (wrapped in `BEGIN ... ROLLBACK`). Confirm you see: `ALL 9 FITTTOLI RLS & INTEGRITY TESTS PASSED.`
4. Copy the project URL and public **anon** key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## Security Policies in Plain Words
1. **Owner-only private tables (`profiles`, `preferences`, `plans`, `sessions`, `set_logs`, `achievement_events`):** You can only read, add, edit, or delete your own rows (`auth.uid()` match). Nobody else — not even a squad-mate — can inspect your weights, reps, readiness, or plans.
2. **Squads (`squads`) & membership (`squad_members`):** You can read only squads you actively belong to and your own membership row. You cannot directly insert or edit these tables; you must go through `create_squad()`, `join_squad()`, or `leave_squad()`.
3. **Hashed invite codes & 5-member cap:** Invite codes are random 10-character tokens whose SHA-256 hash is stored in `squads.invite_code_hash`. The server locks the squad row during join and enforces a maximum of 5 active members.
4. **No direct client writes to `trail_events`:** Clients have zero insert/update/delete policies on `trail_events`. Only the server function `record_planned_set_trail_event()` writes a step after verifying the set belongs to you, is `planned = true`, and is `completed = true`. A unique `source_key` guarantees the same set can never count twice.
5. **Privacy-safe squad overview (`get_squad_overview`):** Squad-mates never query raw tables for each other. This function checks you are an active member and returns only `nickname`, `avatar_colour`, `last_session_date`, and `trail_steps` — never weights, reps, readiness, effort, or notes.
6. **Steps survive leave/reset without keeping identity:** When a member runs `leave_squad()` or `reset_my_data()`, their `trail_events.user_id` is set to `NULL` and labelled `'Past member'` so the group's Trail never moves backwards while their personal identity is removed.
7. **Cheers (`cheers`):** You can read cheers you sent or received on your sessions, and you can only cheer another active squad-mate's session once (`unique (session_id, from_user)`).
