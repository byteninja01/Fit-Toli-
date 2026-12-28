-- ============================================================================
-- FitToli Database Schema & Row-Level Security (RLS)
-- Source of truth: docs/SRS.md v2.0 (Section 8, Section 15, FR-001 to FR-006)
--
-- Requirements covered:
--   - Anonymous auth (auth.uid()) — no email, password, DOB, or body metrics.
--   - 10 tables: profiles, preferences, plans (versioned), sessions, set_logs,
--     squads, squad_members, trail_events, cheers, achievement_events.
--   - Unique planned set per session (same set can never count twice).
--   - trail_events survive when a member leaves or resets (identity removed).
--   - Invite codes generated randomly, stored SHA-256 hashed.
--   - Max 5 active members per squad enforced server-side.
--   - RLS enabled on EVERY table.
--   - Squad-mates see only nickname, avatar colour, session date & Trail steps.
--   - Only server functions write trail_events after validating the session.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

-- ----------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Helper: SHA-256 invite code hashing (never stores plaintext invite codes)
-- ----------------------------------------------------------------------------
create or replace function public.hash_invite_code(p_code text)
returns text
language sql
immutable
strict
set search_path = public, extensions
as $$
  select encode(
    extensions.digest(upper(regexp_replace(trim(p_code), '\s+', '', 'g')), 'sha256'),
    'hex'
  );
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles (FR-001, FR-002, FR-003, SRS 8.2)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 30),
  avatar_colour text not null check (avatar_colour ~ '^#[0-9A-Fa-f]{6}$'),
  adult_confirmed boolean not null check (adult_confirmed = true),
  safety_notice_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 2. preferences (FR-010 to FR-015, SRS 8.2)
-- ----------------------------------------------------------------------------
create table if not exists public.preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  goal text not null check (goal in ('general_fitness', 'strength', 'build_routine', 'stay_active')),
  experience text not null check (experience in ('never', 'some')),
  days_per_week integer not null check (days_per_week between 2 and 4),
  duration_minutes integer not null check (duration_minutes in (10, 20, 30, 45)),
  environment text not null check (environment in ('home', 'gym')),
  equipment text[] not null default '{}',
  planning_note text check (planning_note is null or char_length(planning_note) <= 200),
  updated_at timestamptz not null default now()
);

drop trigger if exists preferences_set_updated_at on public.preferences;
create trigger preferences_set_updated_at
  before update on public.preferences
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. plans (versioned & immutable once used by a session, SRS 8.5, 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  version integer not null check (version >= 1),
  week_json jsonb not null,
  source text not null check (source in ('rules', 'ai')),
  reason text check (reason is null or char_length(reason) <= 300),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, version)
);

drop trigger if exists plans_set_updated_at on public.plans;
create trigger plans_set_updated_at
  before update on public.plans
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. sessions (FR-040 to FR-054, SRS 8.2)
-- ----------------------------------------------------------------------------
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  readiness text not null default 'normal' check (readiness in ('ready', 'normal', 'tired')),
  effort text check (effort is null or effort in ('easy', 'ok', 'hard')),
  is_short boolean not null default false,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'skipped', 'paused')),
  client_request_id text,
  created_at timestamptz not null default now(),
  unique (user_id, client_request_id)
);

create index if not exists sessions_user_started_idx on public.sessions (user_id, started_at desc);

-- Enforce plan immutability once referenced by any session (SRS 8.5, 8.6)
create or replace function public.enforce_plan_immutability()
returns trigger
language plpgsql
as $$
begin
  if (old.week_json is distinct from new.week_json
      or old.source is distinct from new.source
      or old.version is distinct from new.version)
     and exists (select 1 from public.sessions s where s.plan_id = old.id) then
    raise exception 'PLAN_IMMUTABLE: Cannot modify a plan version already used by a session. Create a new plan version instead.';
  end if;
  return new;
end;
$$;

drop trigger if exists plans_immutable_after_session on public.plans;
create trigger plans_immutable_after_session
  before update on public.plans
  for each row execute function public.enforce_plan_immutability();

-- ----------------------------------------------------------------------------
-- 5. set_logs (FR-041 to FR-045, FR-070, NFR-015, SRS 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id text not null check (char_length(trim(exercise_id)) between 1 and 80),
  set_no integer not null check (set_no between 1 and 20),
  planned boolean not null default true,
  completed boolean not null default true,
  reps integer not null check (reps between 1 and 20),
  weight numeric(6, 2) check (weight is null or weight >= 0),
  completed_at timestamptz not null default now(),
  client_mutation_id text,
  unique (user_id, client_mutation_id)
);

-- Critical invariant: a planned set can exist at most once per session
-- (prevents double-counting on retries, duplicate clicks, or reconnects).
create unique index if not exists set_logs_unique_planned_set_idx
  on public.set_logs (session_id, exercise_id, set_no)
  where planned = true;

create index if not exists set_logs_session_idx on public.set_logs (session_id);

-- ----------------------------------------------------------------------------
-- 6. squads (FR-060 to FR-062, SRS 8.2, 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.squads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 40),
  invite_code_hash text not null unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. squad_members (FR-062, FR-065, SRS 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.squad_members (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references public.squads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  status text not null default 'active' check (status in ('active', 'left'))
);

-- At most one active membership per (squad_id, user_id)
create unique index if not exists squad_members_unique_active_idx
  on public.squad_members (squad_id, user_id)
  where status = 'active';

create index if not exists squad_members_user_active_idx
  on public.squad_members (user_id)
  where status = 'active';

-- Defense-in-depth trigger enforcing max 5 active members per squad (FR-062)
create or replace function public.enforce_squad_member_limit()
returns trigger
language plpgsql
as $$
declare
  v_active_count integer;
begin
  if new.status = 'active' then
    select count(*) into v_active_count
    from public.squad_members
    where squad_id = new.squad_id
      and status = 'active'
      and id is distinct from new.id;

    if v_active_count >= 5 then
      raise exception 'SQUAD_FULL: A squad can have at most 5 active members.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists squad_members_max_five on public.squad_members;
create trigger squad_members_max_five
  before insert or update on public.squad_members
  for each row execute function public.enforce_squad_member_limit();

-- ----------------------------------------------------------------------------
-- 8. trail_events (FR-070 to FR-073, NFR-015, SRS 8.5, 8.7)
--    - Survives when a member leaves or resets; user_id becomes NULL.
--    - Only server functions write to this table.
-- ----------------------------------------------------------------------------
create table if not exists public.trail_events (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references public.squads (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  session_id uuid references public.sessions (id) on delete set null,
  set_log_id uuid references public.set_logs (id) on delete set null,
  source_key text not null unique,
  steps integer not null default 1 check (steps = 1),
  member_label text,
  created_at timestamptz not null default now()
);

create index if not exists trail_events_squad_idx on public.trail_events (squad_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 9. cheers (FR-074, SRS 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.cheers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  from_user uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (session_id, from_user)
);

-- ----------------------------------------------------------------------------
-- 10. achievement_events (FR-083, SRS 8.2, 8.6)
-- ----------------------------------------------------------------------------
create table if not exists public.achievement_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (char_length(trim(type)) between 1 and 60),
  source_record_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, type, source_record_id)
);

-- ============================================================================
-- Row-Level Security (enabled on EVERY table)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.preferences enable row level security;
alter table public.plans enable row level security;
alter table public.sessions enable row level security;
alter table public.set_logs enable row level security;
alter table public.squads enable row level security;
alter table public.squad_members enable row level security;
alter table public.trail_events enable row level security;
alter table public.cheers enable row level security;
alter table public.achievement_events enable row level security;

-- profiles: owner-only read/insert/update/delete
create policy profiles_select_own on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy profiles_update_own on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy profiles_delete_own on public.profiles
  for delete to authenticated using (auth.uid() = id);

-- preferences: owner-only
create policy preferences_select_own on public.preferences
  for select to authenticated using (auth.uid() = user_id);
create policy preferences_insert_own on public.preferences
  for insert to authenticated with check (auth.uid() = user_id);
create policy preferences_update_own on public.preferences
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy preferences_delete_own on public.preferences
  for delete to authenticated using (auth.uid() = user_id);

-- plans: owner-only
create policy plans_select_own on public.plans
  for select to authenticated using (auth.uid() = user_id);
create policy plans_insert_own on public.plans
  for insert to authenticated with check (auth.uid() = user_id);
create policy plans_update_own on public.plans
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy plans_delete_own on public.plans
  for delete to authenticated using (auth.uid() = user_id);

-- sessions: owner-only (squad-mates never read raw session rows directly)
create policy sessions_select_own on public.sessions
  for select to authenticated using (auth.uid() = user_id);
create policy sessions_insert_own on public.sessions
  for insert to authenticated with check (auth.uid() = user_id);
create policy sessions_update_own on public.sessions
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy sessions_delete_own on public.sessions
  for delete to authenticated using (auth.uid() = user_id);

-- set_logs: owner-only (session must also belong to caller)
create policy set_logs_select_own on public.set_logs
  for select to authenticated using (auth.uid() = user_id);
create policy set_logs_insert_own on public.set_logs
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.sessions s
      where s.id = session_id and s.user_id = auth.uid()
    )
  );
create policy set_logs_update_own on public.set_logs
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy set_logs_delete_own on public.set_logs
  for delete to authenticated using (auth.uid() = user_id);

-- squads: active members may read basic squad row; writes ONLY via RPC
create policy squads_select_member on public.squads
  for select to authenticated
  using (
    exists (
      select 1 from public.squad_members sm
      where sm.squad_id = squads.id
        and sm.user_id = auth.uid()
        and sm.status = 'active'
    )
  );

-- squad_members: users read only their own membership rows; writes ONLY via RPC
create policy squad_members_select_own on public.squad_members
  for select to authenticated using (auth.uid() = user_id);

-- trail_events: users may read only their own events directly.
-- Group Trail is served via get_squad_overview() RPC.
-- NO INSERT / UPDATE / DELETE policies => clients can NEVER write trail_events.
create policy trail_events_select_own on public.trail_events
  for select to authenticated using (auth.uid() = user_id);

-- cheers: read cheers you sent or received on your own sessions.
-- Insert allowed only for a different active squad-mate's session.
create policy cheers_select_own_or_received on public.cheers
  for select to authenticated
  using (
    from_user = auth.uid()
    or exists (
      select 1 from public.sessions s
      where s.id = cheers.session_id and s.user_id = auth.uid()
    )
  );

create policy cheers_insert_squad_mate on public.cheers
  for insert to authenticated
  with check (
    from_user = auth.uid()
    and exists (
      select 1
      from public.sessions s
      join public.squad_members target_m
        on target_m.user_id = s.user_id and target_m.status = 'active'
      join public.squad_members caller_m
        on caller_m.squad_id = target_m.squad_id
        and caller_m.user_id = auth.uid()
        and caller_m.status = 'active'
      where s.id = session_id
        and s.user_id <> auth.uid()
    )
  );

create policy cheers_delete_own on public.cheers
  for delete to authenticated using (from_user = auth.uid());

-- achievement_events: owner-only
create policy achievement_events_select_own on public.achievement_events
  for select to authenticated using (auth.uid() = user_id);
create policy achievement_events_insert_own on public.achievement_events
  for insert to authenticated with check (auth.uid() = user_id);
create policy achievement_events_delete_own on public.achievement_events
  for delete to authenticated using (auth.uid() = user_id);

-- ============================================================================
-- Server Functions (SECURITY DEFINER)
-- ============================================================================

-- 1. Create a squad with a random high-entropy invite code (stored hashed)
create or replace function public.create_squad(p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_clean_name text := trim(p_name);
  v_raw_code text;
  v_code_hash text;
  v_squad_id uuid;
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_i integer;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if char_length(v_clean_name) < 2 or char_length(v_clean_name) > 40 then
    raise exception 'INVALID_SQUAD_NAME';
  end if;

  -- Generate 10-char unambiguous random invite code
  v_bytes := extensions.gen_random_bytes(10);
  v_raw_code := '';
  for v_i in 0..9 loop
    v_raw_code := v_raw_code || substr(v_alphabet, (get_byte(v_bytes, v_i) % length(v_alphabet)) + 1, 1);
  end loop;

  v_code_hash := public.hash_invite_code(v_raw_code);

  insert into public.squads (name, invite_code_hash, created_by)
  values (v_clean_name, v_code_hash, v_uid)
  returning id into v_squad_id;

  insert into public.squad_members (squad_id, user_id, status)
  values (v_squad_id, v_uid, 'active');

  return jsonb_build_object(
    'squad_id', v_squad_id,
    'name', v_clean_name,
    'invite_code', v_raw_code
  );
end;
$$;

-- 2. Join a squad using an invite code (hash match + max 5 lock check)
create or replace function public.join_squad(p_invite_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_hash text;
  v_squad record;
  v_active_count integer;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  v_hash := public.hash_invite_code(p_invite_code);

  -- Lock the squad row to prevent race conditions on the 5-member cap
  select id, name into v_squad
  from public.squads
  where invite_code_hash = v_hash
  for update;

  if not found then
    raise exception 'INVALID_CODE: Invite code not found.';
  end if;

  if exists (
    select 1 from public.squad_members
    where squad_id = v_squad.id and user_id = v_uid and status = 'active'
  ) then
    return jsonb_build_object(
      'squad_id', v_squad.id,
      'name', v_squad.name,
      'already_member', true
    );
  end if;

  select count(*) into v_active_count
  from public.squad_members
  where squad_id = v_squad.id and status = 'active';

  if v_active_count >= 5 then
    raise exception 'SQUAD_FULL: This squad already has 5 active members.';
  end if;

  insert into public.squad_members (squad_id, user_id, status)
  values (v_squad.id, v_uid, 'active');

  return jsonb_build_object(
    'squad_id', v_squad.id,
    'name', v_squad.name,
    'already_member', false
  );
end;
$$;

-- 3. Leave a squad: keep trail_events intact, remove user identity (FR-073)
create or replace function public.leave_squad(p_squad_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  update public.squad_members
  set status = 'left', left_at = now()
  where squad_id = p_squad_id and user_id = v_uid and status = 'active';

  -- Anonymize trail contribution so the group total never goes backwards
  update public.trail_events
  set user_id = null,
      member_label = 'Past member'
  where squad_id = p_squad_id and user_id = v_uid;
end;
$$;

-- 4. ONLY server path allowed to write trail_events (FR-070, NFR-015)
create or replace function public.record_planned_set_trail_event(p_set_log_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_log record;
  v_inserted integer := 0;
  v_squad record;
  v_source_key text;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select sl.id, sl.session_id, sl.user_id, sl.exercise_id, sl.set_no, sl.planned, sl.completed
  into v_log
  from public.set_logs sl
  join public.sessions s on s.id = sl.session_id
  where sl.id = p_set_log_id
    and sl.user_id = v_uid
    and s.user_id = v_uid;

  if not found then
    raise exception 'SET_LOG_NOT_FOUND';
  end if;

  -- Unplanned extra sets or incomplete sets never earn Trail steps
  if not v_log.planned or not v_log.completed then
    return jsonb_build_object('recorded', 0, 'reason', 'NOT_A_COMPLETED_PLANNED_SET');
  end if;

  for v_squad in
    select squad_id
    from public.squad_members
    where user_id = v_uid and status = 'active'
  loop
    v_source_key := v_squad.squad_id::text || ':' || v_log.session_id::text || ':' || v_log.exercise_id || ':' || v_log.set_no::text;

    insert into public.trail_events (squad_id, user_id, session_id, set_log_id, source_key, steps)
    values (v_squad.squad_id, v_uid, v_log.session_id, v_log.id, v_source_key, 1)
    on conflict (source_key) do nothing;

    if found then
      v_inserted := v_inserted + 1;
    end if;
  end loop;

  return jsonb_build_object('recorded', v_inserted);
end;
$$;

-- 5. Restricted squad overview (FR-063, SRS 8.3, 8.7)
--    Exposes ONLY: nickname, avatar_colour, last_session_date, trail_steps.
--    NEVER exposes weights, reps, readiness, effort, or notes.
create or replace function public.get_squad_overview(p_squad_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_squad_name text;
  v_members jsonb;
  v_past_steps integer;
  v_total_steps integer;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if not exists (
    select 1 from public.squad_members
    where squad_id = p_squad_id and user_id = v_uid and status = 'active'
  ) then
    raise exception 'NOT_A_SQUAD_MEMBER';
  end if;

  select name into v_squad_name from public.squads where id = p_squad_id;

  select coalesce(jsonb_agg(row_to_json(m) order by m.joined_at), '[]'::jsonb)
  into v_members
  from (
    select
      p.nickname,
      p.avatar_colour,
      sm.joined_at,
      (
        select max(te.created_at)::date
        from public.trail_events te
        where te.squad_id = p_squad_id and te.user_id = sm.user_id
      ) as last_session_date,
      coalesce((
        select sum(te.steps)::integer
        from public.trail_events te
        where te.squad_id = p_squad_id and te.user_id = sm.user_id
      ), 0) as trail_steps
    from public.squad_members sm
    join public.profiles p on p.id = sm.user_id
    where sm.squad_id = p_squad_id and sm.status = 'active'
  ) m;

  select coalesce(sum(steps)::integer, 0)
  into v_past_steps
  from public.trail_events
  where squad_id = p_squad_id and user_id is null;

  select coalesce(sum(steps)::integer, 0)
  into v_total_steps
  from public.trail_events
  where squad_id = p_squad_id;

  return jsonb_build_object(
    'squad_id', p_squad_id,
    'name', v_squad_name,
    'total_steps', v_total_steps,
    'past_member_steps', v_past_steps,
    'members', v_members
  );
end;
$$;

-- 6. Reset current user's data while preserving anonymized trail_events (FR-005, SRS 8.4)
create or replace function public.reset_my_data()
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  -- Preserve Trail steps while stripping user identity
  update public.trail_events
  set user_id = null,
      member_label = 'Past member'
  where user_id = v_uid;

  -- Deleting profile cascades to preferences, plans, sessions, set_logs,
  -- squad_members, cheers, and achievement_events.
  delete from public.profiles where id = v_uid;
end;
$$;

-- Lock down execute permissions to authenticated users only
revoke all on function public.create_squad(text) from public;
revoke all on function public.join_squad(text) from public;
revoke all on function public.leave_squad(uuid) from public;
revoke all on function public.record_planned_set_trail_event(uuid) from public;
revoke all on function public.get_squad_overview(uuid) from public;
revoke all on function public.reset_my_data() from public;

grant execute on function public.create_squad(text) to authenticated;
grant execute on function public.join_squad(text) to authenticated;
grant execute on function public.leave_squad(uuid) to authenticated;
grant execute on function public.record_planned_set_trail_event(uuid) to authenticated;
grant execute on function public.get_squad_overview(uuid) to authenticated;
grant execute on function public.reset_my_data() to authenticated;
