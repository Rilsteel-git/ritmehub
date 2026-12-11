import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'

const ACTIVITY_COLUMNS =
  'garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr,rpe,aerobic_stress,calories,recovery_h,source'

/** Latest activities for a user, newest first. Shared by the activities page and API. */
export function listActivities(supabase: SupabaseServerClient, userId: string, limit = 100) {
  return supabase
    .from('activities')
    .select(ACTIVITY_COLUMNS)
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(limit)
}
