const DAY_MS = 86_400_000
/** Garmin accounts here use Western Indonesia Time; calendar days are read in UTC+7. */
const OFFSET_MS = 7 * 3_600_000
const LETTERS = ['S', 'S', 'R', 'K', 'J', 'S', 'M']

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** Monday of the week containing `now`, as YYYY-MM-DD in UTC+7. Weeks start on Monday. */
export function weekStart(now: Date) {
  const local = now.getTime() + OFFSET_MS
  const sinceMonday = (new Date(local).getUTCDay() + 6) % 7
  return isoDay(local - sinceMonday * DAY_MS)
}

export type WeekDay = { day: string; letter: string; km: number }

/** Distance per day for the week containing `now` (Monday first). Missing distances count as no distance. */
export function weekDistances(
  activities: { started_at: string | null; distance_m: number | string | null }[],
  now = new Date(),
) {
  const start = weekStart(now)
  const startMs = Date.parse(`${start}T00:00:00Z`)
  const days: WeekDay[] = LETTERS.map((letter, i) => ({ day: isoDay(startMs + i * DAY_MS), letter, km: 0 }))
  for (const item of activities) {
    if (!item.started_at) continue
    const time = Date.parse(item.started_at)
    if (!Number.isFinite(time)) continue
    const target = days.find(d => d.day === isoDay(time + OFFSET_MS))
    if (target) target.km += (Number(item.distance_m) || 0) / 1000
  }
  return { start, end: days[6].day, days, totalKm: days.reduce((sum, d) => sum + d.km, 0) }
}
