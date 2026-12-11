/** Week schedule helpers for the plan page. Pure; the calendar day is read in UTC+7 like the rest of the app. */

const DAY_MS = 86_400_000
const OFFSET_MS = 7 * 3_600_000

export type SessionKind = 'easy' | 'long'

/**
 * Starting pattern for a week, Monday first, from how many days the owner can train. This is a plain spread of rest
 * days, not coach advice: no distances or durations are invented. Long run goes on Sunday, easy runs fill the rest.
 */
const PATTERNS: Record<number, number[]> = {
  2: [2, 6],
  3: [0, 3, 6],
  4: [0, 2, 4, 6],
  5: [0, 1, 3, 4, 6],
  6: [0, 1, 2, 4, 5, 6],
}

export function weekPattern(available: string): (SessionKind | null)[] {
  const days = PATTERNS[Number(available)] ?? []
  return Array.from({ length: 7 }, (_, i) => (days.includes(i) ? (i === 6 ? 'long' : 'easy') : null))
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** Today as YYYY-MM-DD in UTC+7. */
export const todayIso = (now = new Date()) => isoDay(now.getTime() + OFFSET_MS)

/** The seven dates (Monday first) of the week containing `today` (YYYY-MM-DD). */
export function weekDates(today: string) {
  const ms = Date.parse(`${today}T00:00:00Z`)
  const monday = ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY_MS
  return Array.from({ length: 7 }, (_, i) => isoDay(monday + i * DAY_MS))
}

/** Calendar day an activity started on (UTC+7), or null when the time is missing or invalid. */
export function localDay(startedAt: string | null) {
  const time = startedAt ? Date.parse(startedAt) : NaN
  return Number.isFinite(time) ? isoDay(time + OFFSET_MS) : null
}

/** Whole days from `today` to `event` (negative once it has passed); null when the date is empty or invalid. */
export function daysUntil(event: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event)) return null
  const target = Date.parse(`${event}T00:00:00Z`)
  if (!Number.isFinite(target) || isoDay(target) !== event) return null
  return Math.round((target - Date.parse(`${today}T00:00:00Z`)) / DAY_MS)
}

/** Whether an ISO time is within the last `hours` hours of `now`. Invalid times are not recent. */
export function isRecent(iso: string, hours: number, now = new Date()) {
  const time = Date.parse(iso)
  return Number.isFinite(time) && now.getTime() - time < hours * 3_600_000
}
