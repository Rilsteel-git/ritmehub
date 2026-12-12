import type { Json } from '@/types/database'

/** One day of wellness data, merged from several Garmin endpoints. Missing values stay null, never 0. */
export type DailyRow = {
  user_id: string
  day: string
  steps: number | null
  distance_m: number | null
  step_goal: number | null
  sleep_seconds: number | null
  deep_seconds: number | null
  light_seconds: number | null
  rem_seconds: number | null
  awake_seconds: number | null
  resting_hr: number | null
  min_hr: number | null
  max_hr: number | null
  stress_level: number | null
  hrv_last_night: number | null
  hrv_status: string | null
  body_battery_high: number | null
  body_battery_low: number | null
  body_battery_latest: number | null
  body_battery_charged: number | null
  body_battery_drained: number | null
  raw: Json
}

/** Raw answers from the Garmin endpoints. Any of them can be missing when its request failed. */
export type DailySources = {
  steps?: unknown
  stress?: unknown
  hrv?: unknown
  bodyBattery?: unknown
  sleep?: unknown
  /** Heart rate has one request per day, keyed by day. */
  heartRate?: Record<string, unknown>
}

const DAY_MS = 86_400_000

/** The last `days` calendar days up to and including today, oldest first (UTC dates, as Garmin expects). */
export function recentDays(days: number, now = new Date()) {
  return Array.from({ length: days }, (_, i) =>
    new Date(now.getTime() - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10),
  )
}

const DAY = /^\d{4}-\d{2}-\d{2}$/

const num = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)
const int = (value: unknown): number | null => {
  const n = num(value)
  return n === null ? null : Math.round(n)
}
const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

const empty = (userId: string, day: string): DailyRow => ({
  user_id: userId,
  day,
  steps: null,
  distance_m: null,
  step_goal: null,
  sleep_seconds: null,
  deep_seconds: null,
  light_seconds: null,
  rem_seconds: null,
  awake_seconds: null,
  resting_hr: null,
  min_hr: null,
  max_hr: null,
  stress_level: null,
  hrv_last_night: null,
  hrv_status: null,
  body_battery_high: null,
  body_battery_low: null,
  body_battery_latest: null,
  body_battery_charged: null,
  body_battery_drained: null,
  raw: {},
})

/**
 * Body Battery levels (0 to 100) of one day. Garmin lists each reading as an array and names the position of every
 * field in a descriptor list; fall back to the third position, where the level sits in the usual layout.
 */
function bodyBatteryLevels(day: Record<string, unknown>): number[] {
  const descriptor = list(day.bodyBatteryValueDescriptorDTOList)
    .map(record)
    .find(d => d?.bodyBatteryValueDescriptorKey === 'bodyBatteryLevel')
  const index =
    descriptor && typeof descriptor.bodyBatteryValueDescriptorIndex === 'number'
      ? descriptor.bodyBatteryValueDescriptorIndex
      : 2
  return list(day.bodyBatteryValuesArray)
    .map(reading => (Array.isArray(reading) ? num(reading[index]) : null))
    .filter((level): level is number => level !== null && level >= 0 && level <= 100)
}

/** Merges the endpoint answers into one row per day. Days Garmin has no data for are left out. */
export function mapDaily(userId: string, sources: DailySources): DailyRow[] {
  const days = new Map<string, DailyRow>()
  const row = (day: unknown) => {
    if (typeof day !== 'string' || !DAY.test(day)) return null
    let current = days.get(day)
    if (!current) {
      current = empty(userId, day)
      days.set(day, current)
    }
    return current
  }
  const keep = (target: DailyRow, key: string, value: unknown) => {
    target.raw = { ...(target.raw as Record<string, Json>), [key]: value as Json }
  }

  for (const item of list(sources.steps)) {
    const data = record(item)
    const target = data && row(data.calendarDate)
    if (!data || !target) continue
    target.steps = int(data.totalSteps)
    target.distance_m = num(data.totalDistance)
    target.step_goal = int(data.stepGoal)
    keep(target, 'steps', data)
  }

  for (const item of list(sources.stress)) {
    const data = record(item)
    const target = data && row(data.calendarDate)
    const values = data && record(data.values)
    if (!data || !target || !values) continue
    target.stress_level = int(values.overallStressLevel)
    keep(target, 'stress', values)
  }

  for (const item of list(record(sources.hrv)?.hrvSummaries)) {
    const data = record(item)
    const target = data && row(data.calendarDate)
    if (!data || !target) continue
    target.hrv_last_night = int(data.lastNightAvg)
    target.hrv_status = typeof data.status === 'string' ? data.status : null
    keep(target, 'hrv', data)
  }

  for (const item of list(sources.bodyBattery)) {
    const data = record(item)
    const target = data && row(data.date)
    if (!data || !target) continue
    const levels = bodyBatteryLevels(data)
    if (levels.length) {
      target.body_battery_high = Math.max(...levels)
      target.body_battery_low = Math.min(...levels)
      // The values arrive oldest first, so the last one is the reading the watch shows now.
      target.body_battery_latest = levels[levels.length - 1]
    }
    target.body_battery_charged = int(data.charged)
    target.body_battery_drained = int(data.drained)
    // Only the summary: the full per-minute series is large and not needed.
    keep(target, 'bodyBattery', {
      charged: int(data.charged),
      drained: int(data.drained),
      high: target.body_battery_high,
      low: target.body_battery_low,
      latest: target.body_battery_latest,
    })
  }

  for (const item of list(sources.sleep)) {
    const data = record(item)
    // Garmin returns an all-null record for nights without sleep data.
    if (!data || num(data.sleepTimeSeconds) === null) continue
    const target = row(data.calendarDate)
    if (!target) continue
    target.sleep_seconds = int(data.sleepTimeSeconds)
    target.deep_seconds = int(data.deepSleepSeconds)
    target.light_seconds = int(data.lightSleepSeconds)
    target.rem_seconds = int(data.remSleepSeconds)
    target.awake_seconds = int(data.awakeSleepSeconds)
    keep(target, 'sleep', data)
  }

  for (const [day, value] of Object.entries(sources.heartRate ?? {})) {
    const data = record(value)
    const resting = data && int(data.restingHeartRate)
    // A day without any heart-rate summary comes back with no resting value; skip it.
    if (!data || resting === null) continue
    const target = row(day)
    if (!target) continue
    target.resting_hr = resting
    target.min_hr = int(data.minHeartRate)
    target.max_hr = int(data.maxHeartRate)
    // Only the summary: the per-minute heart-rate series is large and not needed yet.
    keep(target, 'heartRate', {
      restingHeartRate: resting,
      minHeartRate: int(data.minHeartRate),
      maxHeartRate: int(data.maxHeartRate),
      lastSevenDaysAvgRestingHeartRate: int(data.lastSevenDaysAvgRestingHeartRate),
    })
  }

  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day))
}
