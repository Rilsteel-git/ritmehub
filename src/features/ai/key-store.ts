import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'

/* The owner's Anthropic API key, encrypted in Supabase Vault (migration 0007). Same rules as the Garmin key. */

export async function saveAiKey(supabase: SupabaseServerClient, key: string) {
  const { error } = await supabase.rpc('ai_save_key', { api_key: key })
  if (error) throw new Error('Saving the AI key failed')
}

/** The decrypted key, or null. Use it for one request; never return it to the browser. */
export async function readAiKey(supabase: SupabaseServerClient): Promise<string | null> {
  const { data, error } = await supabase.rpc('ai_get_key')
  if (error) {
    console.error('AI key lookup failed')
    return null
  }
  return data
}

export async function hasAiKey(supabase: SupabaseServerClient): Promise<boolean> {
  const { data, error } = await supabase.rpc('ai_has_key')
  return !error && data === true
}

export async function deleteAiKey(supabase: SupabaseServerClient) {
  const { error } = await supabase.rpc('ai_delete_key')
  if (error) throw new Error('Deleting the AI key failed')
}
