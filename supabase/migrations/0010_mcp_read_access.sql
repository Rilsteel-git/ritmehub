-- Read-only access for the owner's local MCP server. The server holds a random token; only its SHA-256 hash is stored
-- here. The functions below check the hash, return summaries of that owner's data only (never the raw Garmin
-- payload, the Garmin key or the AI key) and cannot write anything. Revoke a token by setting revoked_at.

create table if not exists public.mcp_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  label text not null default 'Claude lokal',
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

alter table public.mcp_tokens enable row level security;
-- No policies on purpose: the API roles cannot read or write this table; only the functions below can.
revoke all on public.mcp_tokens from anon, authenticated;

create or replace function public.mcp_owner(p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner uuid;
begin
  if p_token is null or length(p_token) < 32 then
    raise exception 'invalid token';
  end if;
  update public.mcp_tokens
     set last_used_at = now()
   where token_hash = encode(extensions.digest(convert_to(p_token, 'utf8'), 'sha256'), 'hex')
     and revoked_at is null
  returning user_id into owner;
  if owner is null then
    raise exception 'invalid token';
  end if;
  return owner;
end;
$$;
revoke all on function public.mcp_owner(text) from public, anon, authenticated;

create or replace function public.mcp_daily(p_token text, p_days integer default 14)
returns table (
  day date,
  steps integer,
  sleep_seconds integer,
  deep_seconds integer,
  light_seconds integer,
  rem_seconds integer,
  awake_seconds integer,
  resting_hr integer,
  stress_level integer,
  hrv_last_night integer,
  hrv_status text,
  body_battery_high smallint,
  body_battery_low smallint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner(p_token);
begin
  return query
    select d.day, d.steps, d.sleep_seconds, d.deep_seconds, d.light_seconds, d.rem_seconds, d.awake_seconds,
           d.resting_hr, d.stress_level, d.hrv_last_night, d.hrv_status, d.body_battery_high, d.body_battery_low
      from public.garmin_daily d
     where d.user_id = uid
     order by d.day desc
     limit greatest(1, least(coalesce(p_days, 14), 60));
end;
$$;

create or replace function public.mcp_activities(p_token text, p_days integer default 28)
returns table (
  started_at timestamptz,
  sport text,
  name text,
  distance_m numeric,
  duration_s numeric,
  avg_hr integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner(p_token);
begin
  return query
    select a.started_at, a.sport, a.name, a.distance_m, a.duration_s, a.avg_hr
      from public.activities a
     where a.user_id = uid
       and a.started_at >= now() - make_interval(days => greatest(1, least(coalesce(p_days, 28), 90)))
     order by a.started_at desc
     limit 200;
end;
$$;

create or replace function public.mcp_goals(p_token text)
returns table (
  title text,
  event_name text,
  event_date date,
  sport text,
  target_finish_s integer,
  available_days smallint,
  status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner(p_token);
begin
  return query
    select g.title, g.event_name, g.event_date, g.sport, g.target_finish_s, g.available_days, g.status
      from public.goals g
     where g.user_id = uid
     order by (g.status = 'active') desc, g.created_at desc
     limit 20;
end;
$$;

revoke all on function public.mcp_daily(text, integer) from public;
revoke all on function public.mcp_activities(text, integer) from public;
revoke all on function public.mcp_goals(text) from public;
grant execute on function public.mcp_daily(text, integer) to anon, authenticated;
grant execute on function public.mcp_activities(text, integer) to anon, authenticated;
grant execute on function public.mcp_goals(text) to anon, authenticated;
