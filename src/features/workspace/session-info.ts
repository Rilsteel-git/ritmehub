/*
 * Small facts about a planned session: how long it takes and when the body is usually ready again. Both are estimates
 * from plain rules, shown as such; they are not medical advice.
 */
import type { Band, Symptom } from './readiness.ts'
import type { PaceRange, SessionKind } from './training-plan.ts'

/** Minutes for a distance at a pace range (seconds per km), as [short, long], or null without a pace. */
export function durationMinutes(km: number, pace: PaceRange | null): [number, number] | null {
  if (!pace || !(km > 0)) return null
  return [Math.round((km * pace[0]) / 60), Math.round((km * pace[1]) / 60)]
}

/** "45–48 menit", "1 jam 5 menit–1 jam 12 menit" is too long, so long times read as "1 j 05 m". */
export function formatMinutes(minutes: number): string {
  return minutes < 60 ? `${minutes} mnt` : `${Math.floor(minutes / 60)} j ${String(minutes % 60).padStart(2, '0')} m`
}
export function formatDuration([a, b]: [number, number]): string {
  return a === b ? formatMinutes(a) : minutesRange(a, b)
}
const minutesRange = (a: number, b: number) => (b < 60 ? `${a}–${b} mnt` : `${formatMinutes(a)} – ${formatMinutes(b)}`)

export const KIND_LABEL: Record<SessionKind | 'rest', string> = {
  easy: 'Easy run',
  long: 'Long run',
  quality: 'Pace target',
  race: 'Hari event',
  rest: 'Istirahat',
}

export type Recovery = { hours: [number, number] | null; label: string }

const BASE_HOURS: Record<SessionKind, [number, number]> = {
  easy: [24, 24],
  long: [24, 48],
  quality: [48, 48],
  race: [72, 120],
}

/**
 * Estimated time until the next hard day: about 24 hours after an easy run, 24 to 48 after a long run, 48 after a
 * quality session, longer after a race. A low readiness or feeling weak adds a day; fever or sickness has no clock
 * ("sampai pulih"). A recovery time from Garmin, when one is available, replaces the estimate.
 */
export function recoveryEstimate(
  kind: SessionKind,
  band: Band | null,
  symptom: Symptom | null,
  garminHours: number | null = null,
): Recovery {
  if (garminHours !== null && garminHours > 0)
    return { hours: [garminHours, garminHours], label: `sekitar ${Math.round(garminHours)} jam (dari Garmin)` }
  if (symptom === 'demam' || symptom === 'sakit') return { hours: null, label: 'sampai kamu pulih dan gejala hilang' }
  const [lo, hi] = BASE_HOURS[kind]
  const extra = (band === 'rendah' || band === 'sangat-rendah' ? 24 : 0) + (symptom === 'lemas' ? 24 : 0)
  const range: [number, number] = [lo + extra, hi + extra]
  return { hours: range, label: range[0] === range[1] ? `sekitar ${range[0]} jam` : `${range[0]}–${range[1]} jam` }
}
