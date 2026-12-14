/*
 * One-off diagnostic: which Garmin Personal API paths answer, and do any carry a recovery time? Read-only. The answers are
 * kept under `raw.probe` of today's garmin_daily row so they can be inspected later; nothing in the app reads them.
 * Remove this file (and its call in sync.ts) once the question is settled.
 */

/** Bumped when paths are added, so a day that was already probed runs the new list once. */
export const PROBE_VERSION = 2

export type ProbeResult = { name: string; path: string; status: number | null; body: unknown }

/** Largest answer kept whole; bigger ones are reduced to their top-level keys. */
export const MAX_BODY_CHARS = 40_000

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Candidate endpoints (same paths the Garmin Connect web app uses) that might carry a recovery time. */
export function probePaths(day: string, weekStart: string) {
  if (!DAY.test(day) || !DAY.test(weekStart)) throw new Error('Invalid probe date')
  return [
    { name: 'training readiness', path: `/metrics-service/metrics/trainingreadiness/${day}` },
    { name: 'training status daily', path: `/metrics-service/metrics/trainingstatus/daily/${day}` },
    { name: 'training status aggregated', path: `/metrics-service/metrics/trainingstatus/aggregated/${day}` },
    { name: 'training load balance', path: `/metrics-service/metrics/trainingloadbalance/latest/${day}` },
    { name: 'max metrics', path: `/metrics-service/metrics/maxmet/daily/${weekStart}/${day}` },
    { name: 'training plans (Garmin Coach)', path: '/trainingplan-service/trainingplan' },
    { name: 'user summary', path: `/usersummary-service/usersummary/daily/?calendarDate=${day}` },
  ]
}

/** An answer small enough to store as is, or just its shape when it is large. */
export function boundBody(body: unknown) {
  const text = JSON.stringify(body) ?? ''
  if (text.length <= MAX_BODY_CHARS) return body
  const keys = body !== null && typeof body === 'object' ? Object.keys(body as object).slice(0, 80) : []
  return { truncated: true, chars: text.length, keys }
}

/** Whether a stored probe was made with the current list of paths. */
export function probeIsCurrent(stored: unknown) {
  const version = (stored as { version?: unknown } | null)?.version
  return typeof version === 'number' && version >= PROBE_VERSION
}

/** Whether any key anywhere in the answer looks like a recovery time. */
export function mentionsRecovery(body: unknown): boolean {
  return /recover/i.test(JSON.stringify(body) ?? '')
}

export async function runProbe(
  get: (path: string) => Promise<{ status: number; body: unknown }>,
  day: string,
  weekStart: string,
): Promise<ProbeResult[]> {
  const results: ProbeResult[] = []
  for (const { name, path } of probePaths(day, weekStart)) {
    try {
      const { status, body } = await get(path)
      results.push({ name, path, status, body: status >= 200 && status < 300 ? boundBody(body) : null })
    } catch {
      results.push({ name, path, status: null, body: null })
    }
  }
  return results
}
