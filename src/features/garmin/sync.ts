import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'
import { mapActivity, type ActivityRowInput } from './map-activity'
import { fetchRecentActivities } from './personal-api'

/** Fetches the latest Garmin activities and upserts them for the given user. */
export async function syncRecentActivities(supabase: SupabaseServerClient, userId: string, apiKey: string) {
  const fetched = await fetchRecentActivities(apiKey)
  const rows = fetched
    .map(item => mapActivity(userId, item))
    .filter((row): row is ActivityRowInput => row !== null)
  if (rows.length) {
    const { error } = await supabase.from('activities').upsert(rows, { onConflict: 'user_id,garmin_activity_id' })
    if (error) throw new Error('Database upsert failed')
  }
  return { synced: rows.length, fetched: fetched.length, source: 'garmin_personal' as const }
}
