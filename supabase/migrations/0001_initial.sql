-- Run in Supabase SQL Editor after creating the project.
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garmin_activity_id text not null,
  name text not null,
  sport text,
  started_at timestamptz,
  distance_m numeric,
  duration_s numeric,
  avg_hr integer,
  source text not null default 'garmin_personal',
  raw_summary jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now(),
  unique (user_id, garmin_activity_id)
);
create index if not exists activities_user_started_idx on public.activities (user_id, started_at desc);
alter table public.activities enable row level security;
create policy "Owner reads activities" on public.activities for select to authenticated using (auth.uid() = user_id);
create policy "Owner inserts activities" on public.activities for insert to authenticated with check (auth.uid() = user_id);
create policy "Owner updates activities" on public.activities for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_date date,
  sport text,
  created_at timestamptz not null default now()
);
alter table public.goals enable row level security;
create policy "Owner manages goals" on public.goals for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
