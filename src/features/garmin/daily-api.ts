import 'server-only'
import { recentDays, type DailySources } from './map-daily'
import { garminGet, requestAccessToken } from './personal-api'

/**
 * Fetches the wellness data for the last `days` days. A failing endpoint is reported in `failed` and the others
 * still count, so one missing data type never blocks the rest.
 */
export async function fetchDailySources(apiKey: string, days = 14, now = new Date()) {
  const token = await requestAccessToken(apiKey)
  const range = recentDays(days, now)
  const [start, end] = [range[0], range.at(-1)!]
  const failed: string[] = []
  const attempt = async (name: string, path: string) => {
    try {
      return await garminGet(token, path)
    } catch (error) {
      console.error(`Garmin ${name} failed:`, error instanceof Error ? error.message : 'Unknown error')
      failed.push(name)
      return undefined
    }
  }

  const [steps, stress, hrv, sleep, bodyBattery] = await Promise.all([
    attempt('steps', `/usersummary-service/stats/steps/daily/${start}/${end}`),
    attempt('stress', `/usersummary-service/stats/stress/daily/${start}/${end}`),
    attempt('hrv', `/hrv-service/hrv/daily/${start}/${end}`),
    attempt('sleep', `/sleep-service/sleep/dailySleepSummariesByDate?startDate=${start}&endDate=${end}`),
    attempt('body battery', `/wellness-service/wellness/bodyBattery/reports/daily?startDate=${start}&endDate=${end}`),
  ])

  // Heart rate is one request per day; a few at a time keeps the request rate modest.
  const heartRate: Record<string, unknown> = {}
  for (let i = 0; i < range.length; i += 4) {
    await Promise.all(
      range.slice(i, i + 4).map(async day => {
        const value = await attempt('heart rate', `/wellness-service/wellness/dailyHeartRate?date=${day}`)
        if (value !== undefined) heartRate[day] = value
      }),
    )
  }

  const sources: DailySources = { steps, stress, hrv, sleep, bodyBattery, heartRate }
  return { sources, failed: [...new Set(failed)] }
}
