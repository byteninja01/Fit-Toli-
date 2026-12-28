-- ============================================================================
-- FitToli RLS & Data Integrity Tests
-- Run in Supabase SQL Editor or via psql against a DB with schema.sql applied.
-- Wrapped in BEGIN ... ROLLBACK so zero test data is left behind.
-- ============================================================================

begin;

do $$
declare
  v_user_a uuid := '00000000-0000-4000-8000-000000000001';
  v_user_b uuid := '00000000-0000-4000-8000-000000000002';
  v_user_c uuid := '00000000-0000-4000-8000-000000000003';
  v_user_d uuid := '00000000-0000-4000-8000-000000000004';
  v_user_e uuid := '00000000-0000-4000-8000-000000000005';
  v_user_f uuid := '00000000-0000-4000-8000-000000000006';

  v_plan_a uuid;
  v_session_a uuid;
  v_set_planned uuid;
  v_set_extra uuid;
  v_squad jsonb;
  v_squad_id uuid;
  v_invite_code text;
  v_overview jsonb;
  v_count integer;
  v_res jsonb;
  v_caught boolean;
begin
  -- Seed 6 anonymous auth users (as privileged runner)
  insert into auth.users (id, aud, role, is_anonymous)
  values
    (v_user_a, 'authenticated', 'authenticated', true),
    (v_user_b, 'authenticated', 'authenticated', true),
    (v_user_c, 'authenticated', 'authenticated', true),
    (v_user_d, 'authenticated', 'authenticated', true),
    (v_user_e, 'authenticated', 'authenticated', true),
    (v_user_f, 'authenticated', 'authenticated', true);

  -- --------------------------------------------------------------------------
  -- Switch to User A
  -- --------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed)
  values (v_user_a, 'Alpha', '#B7FF00', true);

  insert into public.preferences (user_id, goal, experience, days_per_week, duration_minutes, environment, equipment)
  values (v_user_a, 'general_fitness', 'never', 3, 20, 'home', array['bodyweight']);

  insert into public.plans (user_id, version, week_json, source)
  values (v_user_a, 1, '{"days":[]}'::jsonb, 'rules')
  returning id into v_plan_a;

  insert into public.sessions (user_id, plan_id, readiness, status)
  values (v_user_a, v_plan_a, 'ready', 'in_progress')
  returning id into v_session_a;

  insert into public.set_logs (session_id, user_id, exercise_id, set_no, planned, completed, reps, weight)
  values (v_session_a, v_user_a, 'bodyweight_squat', 1, true, true, 10, 0)
  returning id into v_set_planned;

  insert into public.set_logs (session_id, user_id, exercise_id, set_no, planned, completed, reps, weight)
  values (v_session_a, v_user_a, 'bodyweight_squat', 2, false, true, 10, 0)
  returning id into v_set_extra;

  insert into public.achievement_events (user_id, type, source_record_id)
  values (v_user_a, 'first_set', v_set_planned::text);

  -- TEST 1: Duplicate planned set per session must be rejected
  v_caught := false;
  begin
    insert into public.set_logs (session_id, user_id, exercise_id, set_no, planned, completed, reps)
    values (v_session_a, v_user_a, 'bodyweight_squat', 1, true, true, 8);
  exception when unique_violation then
    v_caught := true;
  end;
  if not v_caught then
    raise exception 'FAIL TEST 1: Duplicate planned set was allowed!';
  end if;

  -- TEST 2: Plan version becomes immutable after a session references it
  v_caught := false;
  begin
    update public.plans set week_json = '{"days":[1]}'::jsonb where id = v_plan_a;
  exception when others then
    v_caught := true;
  end;
  if not v_caught then
    raise exception 'FAIL TEST 2: Plan linked to a session was mutated!';
  end if;

  -- Create a squad as User A
  v_squad := public.create_squad('Morning Crew');
  v_squad_id := (v_squad->>'squad_id')::uuid;
  v_invite_code := v_squad->>'invite_code';

  -- TEST 3: Direct client INSERT into trail_events must be blocked by RLS
  v_caught := false;
  begin
    insert into public.trail_events (squad_id, user_id, source_key, steps)
    values (v_squad_id, v_user_a, 'forged_key', 1);
  exception when insufficient_privilege or others then
    v_caught := true;
  end;
  if not v_caught then
    raise exception 'FAIL TEST 3: Client was allowed to write directly to trail_events!';
  end if;

  -- TEST 4: Server function records planned set once (idempotent) and skips unplanned set
  v_res := public.record_planned_set_trail_event(v_set_planned);
  if (v_res->>'recorded')::integer <> 1 then
    raise exception 'FAIL TEST 4a: Expected 1 recorded trail step, got %', v_res;
  end if;

  v_res := public.record_planned_set_trail_event(v_set_planned);
  if (v_res->>'recorded')::integer <> 0 then
    raise exception 'FAIL TEST 4b: Duplicate call created extra trail step: %', v_res;
  end if;

  v_res := public.record_planned_set_trail_event(v_set_extra);
  if (v_res->>'recorded')::integer <> 0 then
    raise exception 'FAIL TEST 4c: Unplanned set earned a trail step: %', v_res;
  end if;

  -- --------------------------------------------------------------------------
  -- Switch to User B (before joining squad)
  -- --------------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_b, 'role', 'authenticated')::text, true);

  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed)
  values (v_user_b, 'Beta', '#60A5FA', true);

  -- TEST 5: User B CANNOT read any of User A's private rows
  select count(*) into v_count from public.profiles where id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5a: User B read User A profile!'; end if;

  select count(*) into v_count from public.preferences where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5b: User B read User A preferences!'; end if;

  select count(*) into v_count from public.plans where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5c: User B read User A plans!'; end if;

  select count(*) into v_count from public.sessions where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5d: User B read User A sessions!'; end if;

  select count(*) into v_count from public.set_logs where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5e: User B read User A set_logs!'; end if;

  select count(*) into v_count from public.achievement_events where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 5f: User B read User A achievements!'; end if;

  -- TEST 6: User B cannot call get_squad_overview before joining
  v_caught := false;
  begin
    perform public.get_squad_overview(v_squad_id);
  exception when others then
    v_caught := true;
  end;
  if not v_caught then
    raise exception 'FAIL TEST 6: Non-member accessed squad overview!';
  end if;

  -- Join squad with B, C, D, E (total = 5 active members)
  perform public.join_squad(v_invite_code);

  -- TEST 7: Even as a squad-mate, User B STILL cannot read User A's set_logs or sessions
  select count(*) into v_count from public.set_logs where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 7a: Squad-mate read private set_logs!'; end if;
  select count(*) into v_count from public.sessions where user_id = v_user_a;
  if v_count <> 0 then raise exception 'FAIL TEST 7b: Squad-mate read private sessions!'; end if;

  -- Overview works and never contains weights/readiness keys
  v_overview := public.get_squad_overview(v_squad_id);
  if (v_overview->>'total_steps')::integer <> 1 then
    raise exception 'FAIL TEST 7c: Expected total_steps = 1, got %', v_overview;
  end if;
  if v_overview::text like '%weight%' or v_overview::text like '%readiness%' then
    raise exception 'FAIL TEST 7d: Private field leaked in squad overview!';
  end if;

  -- Add Users C, D, E
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_c, 'role', 'authenticated')::text, true);
  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed) values (v_user_c, 'Gamma', '#F472B6', true);
  perform public.join_squad(v_invite_code);

  perform set_config('request.jwt.claims', json_build_object('sub', v_user_d, 'role', 'authenticated')::text, true);
  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed) values (v_user_d, 'Delta', '#FBBF24', true);
  perform public.join_squad(v_invite_code);

  perform set_config('request.jwt.claims', json_build_object('sub', v_user_e, 'role', 'authenticated')::text, true);
  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed) values (v_user_e, 'Epsilon', '#34D399', true);
  perform public.join_squad(v_invite_code);

  -- TEST 8: 6th member (User F) must be blocked by server limit
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_f, 'role', 'authenticated')::text, true);
  insert into public.profiles (id, nickname, avatar_colour, adult_confirmed) values (v_user_f, 'Zeta', '#A78BFA', true);
  v_caught := false;
  begin
    perform public.join_squad(v_invite_code);
  exception when others then
    v_caught := true;
  end;
  if not v_caught then
    raise exception 'FAIL TEST 8: 6th member joined a full squad!';
  end if;

  -- TEST 9: User A resets data — profile deleted, trail_event survives with user_id = NULL
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_a, 'role', 'authenticated')::text, true);
  perform public.reset_my_data();

  -- Verify from User B's squad overview that the Trail total is STILL 1 (as past_member_steps)
  perform set_config('request.jwt.claims', json_build_object('sub', v_user_b, 'role', 'authenticated')::text, true);
  v_overview := public.get_squad_overview(v_squad_id);
  if (v_overview->>'total_steps')::integer <> 1 or (v_overview->>'past_member_steps')::integer <> 1 then
    raise exception 'FAIL TEST 9: Trail step did not survive member reset: %', v_overview;
  end if;

  raise notice 'ALL 9 FITTTOLI RLS & INTEGRITY TESTS PASSED.';
end $$;

rollback;
