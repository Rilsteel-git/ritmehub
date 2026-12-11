-- Lets the local MCP server (write token only) import past activities, for example a Strava history from before the
-- Garmin watch. Rows are stored as garmin_activity_id = 'strava:<id>' with source = 'strava', so importing the same
-- activity twice does nothing. An activity is skipped when a Garmin one already starts within 5 minutes of it with a
-- similar distance. Only summary fields are stored; nothing is ever deleted or overwritten.

create or replace function public.mcp_import_activities(p_token text, p_items jsonb)
returns table (imported integer, skipped integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner_write(p_token);
  total integer;
  added integer;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' then raise exception 'items must be an array'; end if;
  total := jsonb_array_length(p_items);
  if total < 1 or total > 500 then raise exception 'between 1 and 500 items per call'; end if;

  with parsed as (
    select
      left(trim(i->>'id'), 64) as ext_id,
      left(coalesce(nullif(trim(i->>'name'), ''), 'Aktivitas'), 200) as name,
      left(nullif(trim(i->>'sport'), ''), 40) as sport,
      (i->>'started_at')::timestamptz as started_at,
      (i->>'distance_m')::numeric as distance_m,
      (i->>'duration_s')::numeric as duration_s,
      (i->>'avg_hr')::integer as avg_hr
    from jsonb_array_elements(p_items) as i
  ), valid as (
    select * from parsed
     where ext_id is not null and ext_id <> ''
       and started_at is not null and started_at <= now() + interval '1 day' and started_at > now() - interval '30 years'
       and distance_m between 0 and 1000000 and duration_s between 0 and 1000000
       and (avg_hr is null or avg_hr between 30 and 250)
  ), fresh as (
    insert into public.activities as a (user_id, garmin_activity_id, name, sport, started_at, distance_m, duration_s, avg_hr, source)
    select uid, 'strava:' || v.ext_id, v.name, v.sport, v.started_at, v.distance_m, v.duration_s, v.avg_hr, 'strava'
      from valid v
     where not exists (
       select 1 from public.activities g
        where g.user_id = uid
          and g.source <> 'strava'
          and g.started_at between v.started_at - interval '5 minutes' and v.started_at + interval '5 minutes'
          and (coalesce(g.distance_m, 0) = 0 or v.distance_m = 0
               or abs(g.distance_m - v.distance_m) <= 0.05 * greatest(g.distance_m, v.distance_m))
     )
    on conflict (user_id, garmin_activity_id) do nothing
    returning 1
  )
  select count(*)::integer into added from fresh;

  return query select added, total - added;
end;
$$;

revoke all on function public.mcp_import_activities(text, jsonb) from public;
grant execute on function public.mcp_import_activities(text, jsonb) to anon, authenticated;
