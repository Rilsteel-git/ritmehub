-- Targets and event history live in public.goals: one active goal per user, older ones stay as history.
alter table public.goals
  add column if not exists target_finish_s integer check (target_finish_s is null or target_finish_s between 60 and 86400),
  add column if not exists available_days smallint check (available_days is null or available_days between 2 and 6),
  add column if not exists status text not null default 'active' check (status in ('active', 'archived'));

-- Only one active goal at a time, so the plan always has a single source.
create unique index if not exists goals_one_active_per_user on public.goals (user_id) where status = 'active';
create index if not exists goals_user_created_idx on public.goals (user_id, created_at desc);
