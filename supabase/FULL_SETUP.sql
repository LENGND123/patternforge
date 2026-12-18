-- PatternForge Complete Database Setup (Migrations 1 + 2 combined)
-- Paste this entire file into:
-- https://supabase.com/dashboard/project/zodqnsjqcgzfgphulcli/sql/new

-- 1. Public Profiles (stores display stats + leaderboard scores)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_gradient text not null default 'linear-gradient(135deg, #00F0FF 0%, #FF3DCB 100%)',
  xp integer not null default 0 check (xp >= 0),
  weekly_xp integer not null default 0 check (weekly_xp >= 0),
  solved_count integer not null default 0 check (solved_count >= 0),
  streak_days integer not null default 1 check (streak_days >= 0),
  hints_used integer not null default 0 check (hints_used >= 0),
  last_active_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_weekly_xp on public.profiles (weekly_xp desc);
create index if not exists idx_profiles_xp on public.profiles (xp desc);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Lock down client UPDATE to display metadata columns only (XP cannot be forged)
revoke update on public.profiles from authenticated;
grant update (display_name, username, avatar_gradient) on public.profiles to authenticated;

-- 2. Per-user solved problem progress (read-only from client)
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  problem_id text not null,
  pattern_id text not null,
  status text not null check (status in ('solved', 'resume', 'unsolved')),
  xp_awarded integer not null default 0 check (xp_awarded >= 0),
  solved_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, problem_id)
);

create index if not exists idx_user_progress_user on public.user_progress (user_id);

alter table public.user_progress enable row level security;

drop policy if exists "user_progress_select_own" on public.user_progress;
create policy "user_progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_progress_insert_own" on public.user_progress;
drop policy if exists "user_progress_update_own" on public.user_progress;
revoke insert, update, delete on public.user_progress from authenticated;

-- 3. Saved editor code drafts per user + problem + language
create table if not exists public.user_code (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  problem_id text not null,
  language text not null check (language in ('javascript', 'python', 'cpp', 'java')),
  code text not null,
  updated_at timestamptz not null default now(),
  unique (user_id, problem_id, language)
);

create index if not exists idx_user_code_user_problem on public.user_code (user_id, problem_id);

alter table public.user_code enable row level security;

drop policy if exists "user_code_select_own" on public.user_code;
create policy "user_code_select_own"
  on public.user_code
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_code_insert_own" on public.user_code;
create policy "user_code_insert_own"
  on public.user_code
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_code_update_own" on public.user_code;
create policy "user_code_update_own"
  on public.user_code
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Submission history (read-only from client; written strictly by server RPC)
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  problem_id text not null,
  language text not null check (language in ('javascript', 'python', 'cpp', 'java')),
  verdict text not null check (verdict in ('accepted', 'wrong_answer', 'tle', 'runtime_error')),
  passed_cases integer not null default 0,
  total_cases integer not null default 0,
  runtime_ms numeric(10, 2),
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_user_created on public.submissions (user_id, created_at desc);

alter table public.submissions enable row level security;

drop policy if exists "submissions_select_own" on public.submissions;
create policy "submissions_select_own"
  on public.submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "submissions_insert_own" on public.submissions;
revoke insert, update, delete on public.submissions from authenticated;

-- 5. Friendships (for live Friends leaderboard tab)
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  friend_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, friend_id),
  check (user_id <> friend_id)
);

create index if not exists idx_friendships_user on public.friendships (user_id);

alter table public.friendships enable row level security;

drop policy if exists "friendships_select_own" on public.friendships;
create policy "friendships_select_own"
  on public.friendships
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "friendships_insert_own" on public.friendships;
create policy "friendships_insert_own"
  on public.friendships
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "friendships_delete_own" on public.friendships;
create policy "friendships_delete_own"
  on public.friendships
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Auto-provision profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_name text;
begin
  base_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'coder'
  );

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(regexp_replace(base_name, '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(new.id::text, 1, 6),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), base_name)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 7. Authoritative server-side submission & XP award RPC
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
