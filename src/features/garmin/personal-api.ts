import 'server-only'
import type { GarminActivity } from './types'

const BASE_URL = 'https://personal.connectapi.garmin.com'

/** Exchanges the personal API key for a short-lived access token. The key never leaves the server. */
async function requestAccessToken(apiKey: string) {
  const response = await fetch(`${BASE_URL}/personalapitoken-service/personal-api/personal-api-key/token`, {
    method: 'POST',
    headers: { Authorization: `ApiKey ${apiKey}` },
    cache: 'no-store',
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

export async function fetchRecentActivities(apiKey: string, limit = 30): Promise<GarminActivity[]> {
  const token = await requestAccessToken(apiKey)
  const url = new URL('/activitylist-service/activities/search/activities', BASE_URL)
  url.searchParams.set('start', '0')
  url.searchParams.set('limit', String(Math.min(Math.max(limit, 1), 100)))
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
  if (!response.ok) throw new Error(`Garmin activity request failed (${response.status})`)
  const data: unknown = await response.json()
  if (!Array.isArray(data)) throw new Error('Garmin activity response was not a list')
  return data as GarminActivity[]
}
