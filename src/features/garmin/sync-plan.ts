/*
 * How far back a sync reaches. A new connection (or one with a short history) pulls about eight weeks of wellness and up
 * to a hundred activities, so baselines for HRV and resting heart rate and the training-load balance can form. Once the
 * history is there, a sync only refreshes the last two weeks and the latest thirty activities.
 */
const DAY_MS = 86_400_000

export const FULL_HISTORY_DAYS = 28
export const WELLNESS_BACKFILL_WINDOWS = 2
export const ACTIVITY_BACKFILL_LIMIT = 100
export const ACTIVITY_REFRESH_LIMIT = 30

export type WellnessWindow = { days: number; end: Date }

/** Windows of wellness days to fetch, each ending at `end`. Windows are 28 days so no range request grows too large. */
export function wellnessWindows(storedDays: number, now = new Date()): WellnessWindow[] {
  if (storedDays >= FULL_HISTORY_DAYS) return [{ days: 14, end: now }]
  return Array.from({ length: WELLNESS_BACKFILL_WINDOWS }, (_, k) => ({
    days: FULL_HISTORY_DAYS,
    end: new Date(now.getTime() - k * FULL_HISTORY_DAYS * DAY_MS),
  }))
}

export const activityLimit = (storedActivities: number) =>
  storedActivities < ACTIVITY_REFRESH_LIMIT ? ACTIVITY_BACKFILL_LIMIT : ACTIVITY_REFRESH_LIMIT
