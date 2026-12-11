-- Body Battery per day from the Garmin Personal API: the day's highest and lowest level, and how much was
-- recharged and drained. Null when Garmin has no value for that day.
alter table public.garmin_daily
  add column if not exists body_battery_high smallint check (body_battery_high is null or body_battery_high between 0 and 100),
  add column if not exists body_battery_low smallint check (body_battery_low is null or body_battery_low between 0 and 100),
  add column if not exists body_battery_charged smallint,
  add column if not exists body_battery_drained smallint;
