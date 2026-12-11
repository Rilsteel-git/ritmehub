-- A one-tap symptom check-in per day, so the plan can say "rest" when the body says so, whatever the watch shows.
-- Only the owner reads and writes their own rows.

create table if not exists public.daily_checkins (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  status text not null check (status in ('sehat', 'lemas', 'demam', 'sakit')),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.daily_checkins enable row level security;

drop policy if exists "Owner manages checkins" on public.daily_checkins;
create policy "Owner manages checkins" on public.daily_checkins
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
