-- Lets the local MCP server read the owner's symptom check-ins (same token check as the other mcp_* functions).

create or replace function public.mcp_checkins(p_token text, p_days integer default 7)
returns table (day date, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.mcp_owner(p_token);
begin
  return query
    select c.day, c.status
      from public.daily_checkins c
     where c.user_id = uid
       and c.day >= current_date - greatest(1, least(coalesce(p_days, 7), 30))
     order by c.day desc;
end;
$$;

revoke all on function public.mcp_checkins(text, integer) from public;
grant execute on function public.mcp_checkins(text, integer) to anon, authenticated;
