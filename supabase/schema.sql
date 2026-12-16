-- Run this SQL once in Supabase -> SQL Editor -> New Query

create table if not exists public.leaderboard_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  difficulty text not null check (difficulty in ('easy', 'normal', 'hard')),
  score integer not null check (score >= 0),
  wave integer not null check (wave >= 1),
  wpm integer not null check (wpm >= 0 and wpm <= 350),
  accuracy integer not null check (accuracy >= 0 and accuracy <= 100),
  best_streak integer not null default 0 check (best_streak >= 0),
  jokers_count integer not null default 0 check (jokers_count >= 0 and jokers_count <= 5),
  created_at timestamptz not null default now()
);

create index if not exists idx_leaderboard_runs_diff_score
  on public.leaderboard_runs (difficulty, score desc, wave desc);

-- Grant table-level privileges for Supabase Data API roles
grant usage on schema public to anon, authenticated;
grant select on public.leaderboard_runs to anon, authenticated;
grant insert, update on public.leaderboard_runs to authenticated;

alter table public.leaderboard_runs enable row level security;

drop policy if exists "Public read leaderboard" on public.leaderboard_runs;
create policy "Public read leaderboard"
  on public.leaderboard_runs
  for select
  using (true);

drop policy if exists "Authenticated insert own run" on public.leaderboard_runs;
create policy "Authenticated insert own run"
  on public.leaderboard_runs
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated update own run" on public.leaderboard_runs;
create policy "Authenticated update own run"
  on public.leaderboard_runs
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
