import 'server-only'
import type { GarminActivity } from './types'

/** Garmin refused the key (wrong, revoked or expired). */
export class GarminKeyRejected extends Error {
  constructor() {
    super('Garmin rejected the API key')
    this.name = 'GarminKeyRejected'
  }
}

const BASE_URL = 'https://personal.connectapi.garmin.com'

/** Exchanges the personal API key for a short-lived access token. The key never leaves the server. */
export async function requestAccessToken(apiKey: string) {
  const response = await fetch(`${BASE_URL}/personalapitoken-service/personal-api/personal-api-key/token`, {
    method: 'POST',
    headers: { Authorization: `ApiKey ${apiKey}` },
    cache: 'no-store',
  })
  if (response.status === 401 || response.status === 403) throw new GarminKeyRejected()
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

/** Checks the key against Garmin by requesting a token. Returns nothing; throws when Garmin refuses it. */
export async function verifyApiKey(apiKey: string) {
  await requestAccessToken(apiKey)
}

/** GET a Garmin Personal API path with an access token. Returns parsed JSON; throws on a non-2xx answer. */
export async function garminGet(token: string, path: string): Promise<unknown> {
  const response = await fetch(new URL(path, BASE_URL), {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`Garmin request failed (${response.status})`)
  return response.json()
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

export type GarminProfileSettings = {
  timeZone: string | null
  measurementSystem: string | null
  firstDayOfWeek: string | null
  availableTrainingDays: string[]
}

const text = (value: unknown) => (typeof value === 'string' && value ? value : null)

/** Non-identifying account settings from Garmin. The display name is deliberately not read. */
export async function fetchProfileSettings(apiKey: string): Promise<GarminProfileSettings> {
  const token = await requestAccessToken(apiKey)
  const data = (await garminGet(token, '/userprofile-service/userprofile/settings')) as Record<string, unknown> | null
  return {
    timeZone: text(data?.timeZone),
    measurementSystem: text(data?.measurementSystem),
    firstDayOfWeek: text(data?.firstDayOfWeek),
    availableTrainingDays: Array.isArray(data?.availableTrainingDays)
      ? data.availableTrainingDays.filter((day): day is string => typeof day === 'string')
      : [],
  }
}

/** Like garminGet but reports the HTTP status instead of throwing, and never throws on a non-JSON answer. For diagnostics. */
export async function garminProbeGet(token: string, path: string): Promise<{ status: number; body: unknown }> {
  const response = await fetch(new URL(path, BASE_URL), {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) return { status: response.status, body: null }
  try {
    return { status: response.status, body: await response.json() }
  } catch {
    return { status: response.status, body: null }
  }
}
