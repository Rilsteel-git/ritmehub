import 'server-only'

const base = 'https://personal.connectapi.garmin.com'

export type GarminActivity = {
  activityId?: number | string
  activityName?: string
  activityType?: { typeKey?: string }
  startTimeGMT?: string
  distance?: number
  duration?: number
  averageHR?: number
  averageHeartRate?: number
}

async function accessToken(key: string) {
  const response = await fetch(`${base}/personalapitoken-service/personal-api/personal-api-key/token`, {
    method: 'POST', headers: { Authorization: `ApiKey ${key}` }, cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Garmin token request failed (${response.status})`)
  const raw = (await response.text()).trim()
  let token = raw
  if (raw.startsWith('{')) {
    const parsed = JSON.parse(raw) as { access_token?: string; accessToken?: string; token?: string }
    token = parsed.access_token || parsed.accessToken || parsed.token || ''
  }
  token = token.replace(/^"|"$/g, '')
  if (!token) throw new Error('Garmin returned an empty token')
  return token
}

export async function fetchRecentActivities(key: string, limit = 30): Promise<GarminActivity[]> {
  const token = await accessToken(key)
  const url = new URL('/activitylist-service/activities/search/activities', base)
  url.searchParams.set('start', '0')
  url.searchParams.set('limit', String(Math.min(Math.max(limit, 1), 100)))
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
  if (!response.ok) throw new Error(`Garmin activity request failed (${response.status})`)
  const data: unknown = await response.json()
  if (!Array.isArray(data)) throw new Error('Garmin activity response was not a list')
  return data as GarminActivity[]
}

export function mapActivity(userId: string, item: GarminActivity) {
  if (item.activityId == null) return null
  const timestamp = item.startTimeGMT?.trim().replace(' ', 'T')
  const withZone = timestamp ? (/Z$|[+-]\d\d:\d\d$/.test(timestamp) ? timestamp : `${timestamp}Z`) : null
  const startedAt = withZone ? new Date(withZone) : null
  return {
    user_id: userId,
    garmin_activity_id: String(item.activityId),
    name: item.activityName || 'Aktivitas Garmin',
    sport: item.activityType?.typeKey || null,
    started_at: startedAt && !Number.isNaN(startedAt.getTime()) ? startedAt.toISOString() : null,
    distance_m: typeof item.distance === 'number' ? item.distance : null,
    duration_s: typeof item.duration === 'number' ? item.duration : null,
    avg_hr: typeof (item.averageHR ?? item.averageHeartRate) === 'number' ? Math.round(item.averageHR ?? item.averageHeartRate!) : null,
    source: 'garmin_personal',
    raw_summary: item,
  }
}
