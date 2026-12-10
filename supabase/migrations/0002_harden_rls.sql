-- Hardening after the Supabase security and performance advisors.
-- Safe to run more than once, on a project with or without the platform's auto-RLS trigger.

-- 1. Supabase's auto-RLS event-trigger function must not be callable through the API.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

-- 2. Evaluate auth.uid() once per query instead of once per row.
drop policy if exists "Owner reads activities" on public.activities;
create policy "Owner reads activities" on public.activities
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Owner inserts activities" on public.activities;
create policy "Owner inserts activities" on public.activities
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Owner updates activities" on public.activities;
create policy "Owner updates activities" on public.activities
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Owner manages goals" on public.goals;
create policy "Owner manages goals" on public.goals
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 3. Index the goals foreign key (owner lookups and cascade deletes).
create index if not exists goals_user_id_idx on public.goals (user_id);
