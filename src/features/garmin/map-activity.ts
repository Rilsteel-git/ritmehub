import type { Json } from '@/types/database'
import type { GarminActivity } from './types'

/** Pure mapping from a Garmin activity summary to an `activities` row. Missing values stay null, never 0. */
export function mapActivity(userId: string, item: GarminActivity) {
  if (item.activityId == null) return null
  const timestamp = item.startTimeGMT?.trim().replace(' ', 'T')
  const withZone = timestamp ? (/Z$|[+-]\d\d:\d\d$/.test(timestamp) ? timestamp : `${timestamp}Z`) : null
  const startedAt = withZone ? new Date(withZone) : null
  const heartRate = item.averageHR ?? item.averageHeartRate
  return {
    user_id: userId,
    garmin_activity_id: String(item.activityId),
    name: item.activityName || 'Aktivitas Garmin',
    sport: item.activityType?.typeKey || null,
    started_at: startedAt && !Number.isNaN(startedAt.getTime()) ? startedAt.toISOString() : null,
    distance_m: typeof item.distance === 'number' ? item.distance : null,
    duration_s: typeof item.duration === 'number' ? item.duration : null,
    avg_hr: typeof heartRate === 'number' ? Math.round(heartRate) : null,
    source: 'garmin_personal',
    // Parsed straight from Garmin JSON, so it is JSON-serialisable.
    raw_summary: item as Json,
  }
}

export type ActivityRowInput = NonNullable<ReturnType<typeof mapActivity>>
