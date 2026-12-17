-- PatternForge Phase 2 Schema: Auth Profiles, Progress, Code Snapshots, Submissions & Leaderboard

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

-- Everyone can view leaderboard rankings (public display fields only)
create policy "profiles_select_public"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. Per-user solved problem progress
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

create policy "user_progress_select_own"
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_progress_insert_own"
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_progress_update_own"
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Saved editor code per user + problem + language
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

create policy "user_code_select_own"
  on public.user_code
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_code_insert_own"
  on public.user_code
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_code_update_own"
  on public.user_code
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Submission history (for analytics & verification)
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

create policy "submissions_select_own"
  on public.submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "submissions_insert_own"
  on public.submissions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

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

create policy "friendships_select_own"
  on public.friendships
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "friendships_insert_own"
  on public.friendships
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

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
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'coder'
  );

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(regexp_replace(base_name, '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(new.id::text, 1, 6),
    base_name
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
