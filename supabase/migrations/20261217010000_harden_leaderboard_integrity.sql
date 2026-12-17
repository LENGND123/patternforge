-- Phase 4 Security Hardening: Leaderboard Integrity & Server-Side XP Awards
-- Prevents clients from directly updating XP/solved_count or faking accepted submissions.

-- 1. Restrict client UPDATE columns on public.profiles to safe display metadata only
revoke update on public.profiles from authenticated;
grant update (display_name, username, avatar_gradient) on public.profiles to authenticated;

-- 2. Disallow direct client writes to user_progress & submissions (server-only via record_submission RPC)
drop policy if exists "user_progress_insert_own" on public.user_progress;
drop policy if exists "user_progress_update_own" on public.user_progress;
drop policy if exists "submissions_insert_own" on public.submissions;

revoke insert, update, delete on public.user_progress from authenticated;
revoke insert, update, delete on public.submissions from authenticated;

-- 3. Authoritative server-side submission & XP award function
create or replace function public.record_submission(
  p_user_id uuid,
  p_problem_id text,
  p_pattern_id text,
  p_language text,
  p_passed boolean,
  p_passed_cases integer,
  p_total_cases integer,
  p_runtime_ms numeric,
  p_xp_reward integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_was_solved boolean := false;
  v_award integer := 0;
  v_new_xp integer := 0;
  v_new_weekly integer := 0;
  v_new_solved integer := 0;
begin
  insert into public.submissions (
    user_id,
    problem_id,
    language,
    verdict,
    passed_cases,
    total_cases,
    runtime_ms
  ) values (
    p_user_id,
    p_problem_id,
    p_language,
    case when p_passed then 'accepted' else 'wrong_answer' end,
    greatest(0, coalesce(p_passed_cases, 0)),
    greatest(0, coalesce(p_total_cases, 0)),
    greatest(0, coalesce(p_runtime_ms, 0))
  );

  if p_passed then
    select exists (
      select 1
      from public.user_progress up
      where up.user_id = p_user_id
        and up.problem_id = p_problem_id
        and up.status = 'solved'
    )
    into v_was_solved;

    if not v_was_solved then
      v_award := greatest(0, coalesce(p_xp_reward, 0));
    end if;

    insert into public.user_progress (
      user_id,
      problem_id,
      pattern_id,
      status,
      xp_awarded,
      solved_at,
      updated_at
    ) values (
      p_user_id,
      p_problem_id,
      p_pattern_id,
      'solved',
      v_award,
      now(),
      now()
    )
    on conflict (user_id, problem_id)
    do update set
      status = 'solved',
      xp_awarded = greatest(public.user_progress.xp_awarded, excluded.xp_awarded),
      solved_at = coalesce(public.user_progress.solved_at, now()),
      updated_at = now();

    select count(*)
    into v_new_solved
    from public.user_progress
    where user_id = p_user_id
      and status = 'solved';

    update public.profiles
    set
      xp = xp + v_award,
      weekly_xp = weekly_xp + v_award,
      solved_count = v_new_solved,
      last_active_date = current_date,
      updated_at = now()
    where id = p_user_id
    returning xp, weekly_xp into v_new_xp, v_new_weekly;
  else
    select xp, weekly_xp, solved_count
    into v_new_xp, v_new_weekly, v_new_solved
    from public.profiles
    where id = p_user_id;
  end if;

  return jsonb_build_object(
    'awarded_xp', v_award,
    'already_solved', v_was_solved,
    'xp', coalesce(v_new_xp, 0),
    'weekly_xp', coalesce(v_new_weekly, 0),
    'solved_count', coalesce(v_new_solved, 0)
  );
end;
$$;

revoke all on function public.record_submission(
  uuid, text, text, text, boolean, integer, integer, numeric, integer
) from public, anon, authenticated;

grant execute on function public.record_submission(
  uuid, text, text, text, boolean, integer, integer, numeric, integer
) to service_role;
