-- Effort and recovery figures that a watch reports per session (Huawei Health shows recovery time, aerobic and anaerobic
-- training stress, VO2Max and calories). They are kept as typed columns so the training plan and the readiness estimate can
-- read them later; everything else the watch reported stays in raw_summary. All nullable: Garmin rows simply leave them empty.
-- The existing owner-only policies on activities already cover these columns.
alter table public.activities
  add column if not exists recovery_h smallint check (recovery_h between 0 and 240),
  add column if not exists aerobic_stress numeric(2, 1) check (aerobic_stress between 0 and 5),
  add column if not exists anaerobic_stress numeric(2, 1) check (anaerobic_stress between 0 and 5),
  add column if not exists vo2max smallint check (vo2max between 10 and 90),
  add column if not exists calories integer check (calories between 0 and 20000);
comment on column public.activities.recovery_h is 'Hours of recovery the watch recommended after the session.';
comment on column public.activities.aerobic_stress is 'Aerobic training stress of the session, 0 to 5 (Huawei scale).';
comment on column public.activities.anaerobic_stress is 'Anaerobic training stress of the session, 0 to 5 (Huawei scale).';
comment on column public.activities.vo2max is 'VO2Max estimate reported with the session, ml/kg/min.';
comment on column public.activities.calories is 'Total calories reported by the watch, kcal.';
