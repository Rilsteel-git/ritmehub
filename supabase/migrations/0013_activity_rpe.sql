-- Self-reported effort (RPE, 1 to 10) per activity, entered after a run. Used as the fallback for training load when
-- Garmin does not provide one. The existing owner-only update policy on activities already covers this column.
alter table public.activities add column if not exists rpe smallint check (rpe between 1 and 10);
comment on column public.activities.rpe is 'Self-reported effort after the run, 1 (very easy) to 10 (maximal). Used for session-RPE load.';
