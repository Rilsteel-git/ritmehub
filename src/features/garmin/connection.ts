import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'

/** True once the owner has connected Garmin (a row exists). The key itself is never read here. */
export async function isGarminConnected(supabase: SupabaseServerClient, userId: string) {
  const { data, error } = await supabase
    .from('garmin_connections')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) {
    console.error('Garmin connection lookup failed:', error.message)
    return false
  }
  return data !== null
}
