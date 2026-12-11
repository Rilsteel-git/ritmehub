-- The owner's Anthropic API key (for AI-written training plans), stored encrypted in Supabase Vault exactly like
-- the Garmin key: only these functions touch it, each on the signed-in user's own secret. Plus a column on goals
-- that keeps the plan the AI wrote for that target.

create or replace function public.ai_save_key(api_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  secret_name text;
  existing uuid;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  if api_key is null or length(btrim(api_key)) < 20 then
    raise exception 'invalid key';
  end if;
  secret_name := 'anthropic_api_key_' || uid::text;
  select id into existing from vault.secrets where name = secret_name;
  if existing is null then
    perform vault.create_secret(btrim(api_key), secret_name, 'Anthropic API key');
  else
    perform vault.update_secret(existing, btrim(api_key));
  end if;
end;
$$;

create or replace function public.ai_get_key()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  found text;
begin
  if uid is null then
    return null;
  end if;
  select decrypted_secret into found
  from vault.decrypted_secrets
  where name = 'anthropic_api_key_' || uid::text;
  return found;
end;
$$;

-- Lets Settings show "key saved" without decrypting anything.
create or replace function public.ai_has_key()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return false;
  end if;
  return exists (select 1 from vault.secrets where name = 'anthropic_api_key_' || uid::text);
end;
$$;

create or replace function public.ai_delete_key()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return;
  end if;
  delete from vault.secrets where name = 'anthropic_api_key_' || uid::text;
end;
$$;

revoke all on function public.ai_save_key(text) from public, anon;
revoke all on function public.ai_get_key() from public, anon;
revoke all on function public.ai_has_key() from public, anon;
revoke all on function public.ai_delete_key() from public, anon;
grant execute on function public.ai_save_key(text) to authenticated;
grant execute on function public.ai_get_key() to authenticated;
grant execute on function public.ai_has_key() to authenticated;
grant execute on function public.ai_delete_key() to authenticated;

alter table public.goals add column if not exists ai_plan jsonb;
