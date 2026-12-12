-- The newest Body Battery reading of the day, as the watch shows it. The day's high and low were already kept; the high of a
-- day that starts drained says nothing about now, so the readiness estimate needs the latest value. Nullable: rows synced
-- before this column simply leave it empty until the next sync. The owner-only policies on garmin_daily already cover it.
alter table public.garmin_daily
  add column if not exists body_battery_latest smallint check (body_battery_latest between 0 and 100);
comment on column public.garmin_daily.body_battery_latest is 'Newest Body Battery level of the day (0 to 100).';
