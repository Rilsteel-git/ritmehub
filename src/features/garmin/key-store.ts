import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'

/*
 * The owner's Garmin Personal API key lives encrypted in Supabase Vault. These wrappers call the database
 * functions from migration 0005, which only ever touch the signed-in user's own secret. Errors never carry the key.
 */

export async function saveGarminKey(supabase: SupabaseServerClient, key: string) {
  const { error } = await supabase.rpc('garmin_save_key', { api_key: key })
  if (error) throw new Error('Saving the Garmin key failed')
}

/** The decrypted key, or null when none is stored. Use it for one request; never return it to the browser. */
export async function readGarminKey(supabase: SupabaseServerClient): Promise<string | null> {
  const { data, error } = await supabase.rpc('garmin_get_key')
  if (error) {
    console.error('Garmin key lookup failed')
    return null
  }
  return data
}

export async function deleteGarminKey(supabase: SupabaseServerClient) {
  const { error } = await supabase.rpc('garmin_delete_key')
  if (error) throw new Error('Deleting the Garmin key failed')
}
