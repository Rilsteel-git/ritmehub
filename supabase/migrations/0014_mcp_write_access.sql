-- Write access for the owner's local MCP server, opt-in per token. Existing tokens stay read only (can_write = false).
-- Writes go through the functions below: they check the token hash AND can_write, only touch that owner's rows, and
-- validate every value. They never touch Garmin data, the Garmin key or the AI key.

alter table public.mcp_tokens add column if not exists can_write boolean not null default false;

create or replace function public.mcp_owner_write(p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner uuid := public.mcp_owner(p_token);
begin
  if not exists (
    select 1 from public.mcp_tokens
     where user_id = owner
       and token_hash = encode(extensions.digest(convert_to(p_token, 'utf8'), 'sha256'), 'hex')
       and can_write
  ) then
    raise exception 'token is read only';
  end if;
  return owner;
end;
$$;
revoke all on function public.mcp_owner_write(text) from public, anon, authenticated;

create or replace function public.mcp_save_checkin(p_token text, p_day date, p_status text)
returns table (day date, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner_write(p_token);
begin
  if p_status is null or p_status not in ('sehat', 'lemas', 'demam', 'sakit') then
    raise exception 'invalid status';
  end if;
  if p_day is null or p_day > current_date + 1 or p_day < current_date - 30 then
    raise exception 'invalid day';
  end if;
  return query
    insert into public.daily_checkins as c (user_id, day, status, updated_at)
    values (uid, p_day, p_status, now())
    on conflict (user_id, day) do update set status = excluded.status, updated_at = now()
    returning c.day, c.status;
end;
$$;

-- New target: the previous active one moves to the history (archived), same as saving a target in the app.
create or replace function public.mcp_save_goal(
  p_token text,
  p_title text,
  p_event_name text default null,
  p_event_date date default null,
  p_target_finish_s integer default null,
  p_available_days smallint default null
)
returns table (title text, event_name text, event_date date, target_finish_s integer, available_days smallint, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner_write(p_token);
begin
  if p_title is null or p_title not in ('5K', '10K', 'Half marathon', 'Marathon', 'Tanpa event') then
    raise exception 'invalid title';
  end if;
  if p_event_name is not null and char_length(p_event_name) > 80 then raise exception 'event name too long'; end if;
  if p_target_finish_s is not null and p_target_finish_s not between 60 and 86400 then raise exception 'invalid finish time'; end if;
  if p_available_days is not null and p_available_days not between 2 and 6 then raise exception 'invalid training days'; end if;
  update public.goals g set status = 'archived' where g.user_id = uid and g.status = 'active';
  return query
    insert into public.goals as g (user_id, title, event_name, event_date, sport, target_finish_s, available_days, status)
    values (uid, p_title, nullif(trim(p_event_name), ''), p_event_date, 'running', p_target_finish_s, p_available_days, 'active')
    returning g.title, g.event_name, g.event_date, g.target_finish_s, g.available_days, g.status;
end;
$$;

-- Edits the active target in place. Only the fields passed are changed; its AI plan is dropped because it was written
-- for the old values.
create or replace function public.mcp_update_goal(
  p_token text,
  p_event_name text default null,
  p_event_date date default null,
  p_target_finish_s integer default null,
  p_available_days smallint default null
)
returns table (title text, event_name text, event_date date, target_finish_s integer, available_days smallint, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner_write(p_token);
begin
  if p_event_name is not null and char_length(p_event_name) > 80 then raise exception 'event name too long'; end if;
  if p_target_finish_s is not null and p_target_finish_s not between 60 and 86400 then raise exception 'invalid finish time'; end if;
  if p_available_days is not null and p_available_days not between 2 and 6 then raise exception 'invalid training days'; end if;
  return query
    update public.goals as g
       set event_name = coalesce(nullif(trim(p_event_name), ''), g.event_name),
           event_date = coalesce(p_event_date, g.event_date),
           target_finish_s = coalesce(p_target_finish_s, g.target_finish_s),
           available_days = coalesce(p_available_days, g.available_days),
           ai_plan = null
     where g.user_id = uid and g.status = 'active'
    returning g.title, g.event_name, g.event_date, g.target_finish_s, g.available_days, g.status;
  if not found then raise exception 'no active target'; end if;
end;
$$;

revoke all on function public.mcp_save_checkin(text, date, text) from public;
revoke all on function public.mcp_save_goal(text, text, text, date, integer, smallint) from public;
revoke all on function public.mcp_update_goal(text, text, date, integer, smallint) from public;
grant execute on function public.mcp_save_checkin(text, date, text) to anon, authenticated;
grant execute on function public.mcp_save_goal(text, text, text, date, integer, smallint) to anon, authenticated;
grant execute on function public.mcp_update_goal(text, text, date, integer, smallint) to anon, authenticated;
