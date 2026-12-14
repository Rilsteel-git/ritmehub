import 'server-only'
import type { SupabaseServerClient } from '@/lib/supabase/server'
import type { Json } from '@/types/database'
import { fetchDailySources } from './daily-api'
import { mapActivity, type ActivityRowInput } from './map-activity'
import { mapDaily } from './map-daily'
import { fetchRecentActivities, garminProbeGet, GarminKeyRejected, requestAccessToken } from './personal-api'
import { PROBE_VERSION, probeIsCurrent, runProbe } from './probe'
import { activityLimit, wellnessWindows } from './sync-plan'

/** Fetches the latest Garmin activities and upserts them for the given user. */
export async function syncRecentActivities(supabase: SupabaseServerClient, userId: string, apiKey: string) {
  const { count } = await supabase.from('activities').select('id', { count: 'exact', head: true }).eq('user_id', userId)
  const fetched = await fetchRecentActivities(apiKey, activityLimit(count ?? 0))
  const rows = fetched.map(item => mapActivity(userId, item)).filter((row): row is ActivityRowInput => row !== null)
  if (rows.length) {
    const { error } = await supabase.from('activities').upsert(rows, { onConflict: 'user_id,garmin_activity_id' })
    if (error) throw new Error('Database upsert failed')
  }
  return { synced: rows.length, fetched: fetched.length, source: 'garmin_personal' as const }
}

/** Fetches sleep, steps, heart rate, stress and HRV for the last days and upserts one row per day. */
export async function syncDailyWellness(supabase: SupabaseServerClient, userId: string, apiKey: string) {
  // A new or short history reaches about eight weeks back so HRV and resting-HR baselines can form.
  const { count } = await supabase
    .from('garmin_daily')
    .select('day', { count: 'exact', head: true })
    .eq('user_id', userId)
  const failed = new Set<string>()
  const rows: ReturnType<typeof mapDaily> = []
  for (const window of wellnessWindows(count ?? 0)) {
    const part = await fetchDailySources(apiKey, window.days, window.end)
    part.failed.forEach(name => failed.add(name))
    rows.push(...mapDaily(userId, part.sources))
  }
  if (rows.length) {
    const { error } = await supabase.from('garmin_daily').upsert(
      rows.map(row => ({ ...row, synced_at: new Date().toISOString() })),
      { onConflict: 'user_id,day' },
    )
    if (error) throw new Error('Database upsert failed')
  }
  return { days: rows.length, failed: [...failed] }
}

/**
 * Diagnostic: asks Garmin which of a few paths answer (does anything carry a recovery time?) and keeps the answers under
 * `raw.probe` of today's row. Once per day, read only, and it never throws, so it cannot break a sync.
 */
async function probeOncePerDay(supabase: SupabaseServerClient, userId: string, apiKey: string, now = new Date()) {
  try {
    const day = now.toISOString().slice(0, 10)
    const weekStart = new Date(now.getTime() - 6 * 86_400_000).toISOString().slice(0, 10)
    const { data } = await supabase
      .from('garmin_daily')
      .select('raw')
      .eq('user_id', userId)
      .eq('day', day)
      .maybeSingle()
    const raw = data?.raw
    if (
      !data ||
      raw === null ||
      typeof raw !== 'object' ||
      Array.isArray(raw) ||
      probeIsCurrent((raw as Record<string, unknown>).probe)
    )
      return
    const token = await requestAccessToken(apiKey)
    const probe = await runProbe(path => garminProbeGet(token, path), day, weekStart)
    await supabase
      .from('garmin_daily')
      .update({ raw: { ...raw, probe: { version: PROBE_VERSION, at: now.toISOString(), results: probe } } as Json })
      .eq('user_id', userId)
      .eq('day', day)
  } catch {
    // Diagnostic only.
  }
}

/** Activities and daily wellness together. Each part reports on its own, so one failing does not hide the other. */
export async function syncAll(supabase: SupabaseServerClient, userId: string, apiKey: string) {
  const [activities, daily] = await Promise.allSettled([
    syncRecentActivities(supabase, userId, apiKey),
    syncDailyWellness(supabase, userId, apiKey),
  ])
  for (const result of [activities, daily])
    if (result.status === 'rejected')
      console.error(
        'Garmin sync part failed:',
        result.reason instanceof Error ? result.reason.message : 'Unknown error',
      )
  if (daily.status === 'fulfilled') await probeOncePerDay(supabase, userId, apiKey)
  return {
    activities: activities.status === 'fulfilled' ? activities.value.synced : null,
    days: daily.status === 'fulfilled' ? daily.value.days : null,
    keyRejected: [activities, daily].some(r => r.status === 'rejected' && r.reason instanceof GarminKeyRejected),
    partial: daily.status === 'fulfilled' && daily.value.failed.length > 0,
    ok: activities.status === 'fulfilled' || daily.status === 'fulfilled',
  }
}
