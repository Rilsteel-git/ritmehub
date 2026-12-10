-- Whether the owner has connected Garmin. The API key itself stays in the server environment;
-- this table only records that the key was checked against Garmin and when.
create table if not exists public.garmin_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  connected_at timestamptz not null default now()
);

alter table public.garmin_connections enable row level security;

drop policy if exists "Owner reads garmin connection" on public.garmin_connections;
create policy "Owner reads garmin connection" on public.garmin_connections
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Owner connects garmin" on public.garmin_connections;
create policy "Owner connects garmin" on public.garmin_connections
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Owner updates garmin connection" on public.garmin_connections;
create policy "Owner updates garmin connection" on public.garmin_connections
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Owner disconnects garmin" on public.garmin_connections;
create policy "Owner disconnects garmin" on public.garmin_connections
  for delete to authenticated using ((select auth.uid()) = user_id);
