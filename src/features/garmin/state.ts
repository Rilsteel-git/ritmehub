import 'server-only'
import { ownerSession } from '@/features/auth/owner-session'
import { isSupabaseConfigured } from '@/lib/env/public'
import type { SupabaseServerClient } from '@/lib/supabase/server'
import type { GarminDaily } from '@/types/database'
import { isGarminConnected } from './connection'
import { wakeFromSleep } from './wake'

export type GarminState = { connected: false } | { connected: true; supabase: SupabaseServerClient; userId: string }

/** Whether the signed-in owner has connected Garmin, with what a page needs to read their data. */
export async function garminState(): Promise<GarminState> {
  if (!isSupabaseConfigured()) return { connected: false }
  const session = await ownerSession()
  if (!session.ok || !(await isGarminConnected(session.supabase, session.user.id))) return { connected: false }
  return { connected: true, supabase: session.supabase, userId: session.user.id }
}

export type DailyView = Omit<GarminDaily, 'user_id' | 'raw'>

const DAILY_COLUMNS =
  'day,steps,distance_m,step_goal,sleep_seconds,deep_seconds,light_seconds,rem_seconds,awake_seconds,resting_hr,min_hr,max_hr,stress_level,hrv_last_night,hrv_status,body_battery_high,body_battery_low,body_battery_charged,body_battery_drained,synced_at'

/** Latest days of Garmin wellness data, newest first. */
export async function listDaily(supabase: SupabaseServerClient, userId: string, limit = 14): Promise<DailyView[]> {
  const { data, error } = await supabase
    .from('garmin_daily')
    .select(DAILY_COLUMNS)
    .eq('user_id', userId)
    .order('day', { ascending: false })
    .limit(limit)
  if (error) {
    console.error('Garmin daily lookup failed:', error.message)
    return []
  }
  return data ?? []
}

/** When Garmin data was last saved, or null when nothing has been synced yet. */
export async function lastSyncedAt(supabase: SupabaseServerClient, userId: string): Promise<string | null> {
  const { data } = await supabase
    .from('garmin_daily')
    .select('synced_at')
    .eq('user_id', userId)
    .order('synced_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return data?.synced_at ?? null
}

/** Wake-up times (minutes after midnight) of the recent nights that have sleep data, newest first. */
export async function recentWakeMinutes(
  supabase: SupabaseServerClient,
  userId: string,
  nights = 14,
): Promise<number[]> {
  const { data, error } = await supabase
    .from('garmin_daily')
    .select('raw')
    .eq('user_id', userId)
    .not('sleep_seconds', 'is', null)
    .order('day', { ascending: false })
    .limit(nights)
  if (error) {
    console.error('Wake time lookup failed:', error.message)
    return []
  }
  return (data ?? []).flatMap(row => {
    const raw = row.raw && typeof row.raw === 'object' && !Array.isArray(row.raw) ? row.raw : null
    const minutes = wakeFromSleep(raw?.sleep)
    return minutes === null ? [] : [minutes]
  })
}
