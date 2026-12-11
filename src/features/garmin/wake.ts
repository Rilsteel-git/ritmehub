/*
 * Wake-up time from the sleep data Garmin already gave us. Garmin's "local" timestamps are epoch milliseconds shifted
 * by the device's time zone, so reading them as UTC gives the clock time on the owner's wrist.
 */

const DAY_MS = 86_400_000

/** Minutes after midnight (0 to 1439) of a local sleep-end timestamp, or null when it is not a usable number. */
export function wakeMinutes(localMs: unknown): number | null {
  if (typeof localMs !== 'number' || !Number.isFinite(localMs) || localMs <= 0) return null
  return Math.floor((((localMs % DAY_MS) + DAY_MS) % DAY_MS) / 60_000)
}

/** Wake time of one night from its stored sleep record. Only a plausible morning (03:00 to 12:00) counts. */
export function wakeFromSleep(sleep: unknown): number | null {
  const record = sleep && typeof sleep === 'object' ? (sleep as Record<string, unknown>) : null
  const minutes = wakeMinutes(record?.sleepEndTimestampLocal)
  return minutes !== null && minutes >= 3 * 60 && minutes <= 12 * 60 ? minutes : null
}

export type WakeSummary = { nights: number; wake: number; sync: number }

/** Average wake time over the given nights and the best time to sync: one hour later, on a five-minute step. */
export function summarizeWake(minutes: number[]): WakeSummary | null {
  if (!minutes.length) return null
  const wake = Math.round(minutes.reduce((a, b) => a + b, 0) / minutes.length)
  return { nights: minutes.length, wake, sync: Math.round((wake + 60) / 5) * 5 }
}

export const formatClock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`
