-- The owner's Garmin Personal API key, stored encrypted in Supabase Vault instead of a server variable.
-- The key never sits in a normal table. Only these three functions touch it, and each one works on the
-- signed-in user's own secret (named after auth.uid()), so nobody can read or change another user's key.

create or replace function public.garmin_save_key(api_key text)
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
  secret_name := 'garmin_personal_key_' || uid::text;
  select id into existing from vault.secrets where name = secret_name;
  if existing is null then
    perform vault.create_secret(btrim(api_key), secret_name, 'Garmin Personal API key');
  else
    perform vault.update_secret(existing, btrim(api_key));
  end if;
end;
$$;

create or replace function public.garmin_get_key()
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
  where name = 'garmin_personal_key_' || uid::text;
  return found;
end;
$$;

create or replace function public.garmin_delete_key()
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
  delete from vault.secrets where name = 'garmin_personal_key_' || uid::text;
end;
$$;

-- Callable by signed-in users only, never by anonymous API requests.
revoke all on function public.garmin_save_key(text) from public, anon;
revoke all on function public.garmin_get_key() from public, anon;
revoke all on function public.garmin_delete_key() from public, anon;
grant execute on function public.garmin_save_key(text) to authenticated;
grant execute on function public.garmin_get_key() to authenticated;
grant execute on function public.garmin_delete_key() to authenticated;
