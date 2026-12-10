/** Pure helpers for targets stored as goals: finish time text <-> seconds and the goal -> form mapping. */

/** Title used when only the training availability was saved, without an event. */
export const NO_EVENT_TITLE = 'Tanpa event'

/** "2:15:00" or "02:15:00" -> seconds, or null when empty or invalid. */
export function finishToSeconds(value: string): number | null {
  const match = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/.exec(value.trim())
  if (!match) return null
  const total = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
  return total > 0 ? total : null
}

/** Seconds -> "HH:MM:SS", or an empty string when there is no finish time. */
export function secondsToFinish(seconds: number | null): string {
  if (!seconds || seconds < 1) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`
}
