-- One row per calendar day of the owner's own Garmin wellness data (sleep, steps, heart rate, stress, HRV).
-- Columns stay null when Garmin has no value for that day; `raw` keeps what Garmin returned for later use.
create table if not exists public.garmin_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  steps integer,
  distance_m numeric,
  step_goal integer,
  sleep_seconds integer,
  deep_seconds integer,
  light_seconds integer,
  rem_seconds integer,
  awake_seconds integer,
  resting_hr integer,
  min_hr integer,
  max_hr integer,
  stress_level integer,
  hrv_last_night integer,
  hrv_status text,
  raw jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.garmin_daily enable row level security;

drop policy if exists "Owner reads garmin daily" on public.garmin_daily;
create policy "Owner reads garmin daily" on public.garmin_daily
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Owner inserts garmin daily" on public.garmin_daily;
create policy "Owner inserts garmin daily" on public.garmin_daily
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Owner updates garmin daily" on public.garmin_daily;
create policy "Owner updates garmin daily" on public.garmin_daily
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
