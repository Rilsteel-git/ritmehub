/*
 * Ritme's own readiness estimate (0 to 100) and the adjustment it suggests for today's session.
 *
 * It is NOT Garmin's Training Readiness: Garmin's formula is not published and its score is not available through the
 * Personal API. This borrows ideas from open, documented sources: a weighted composite of sleep, HRV, resting heart
 * rate and training balance (Intervals Companion), baselines from the owner's own recent days (ImReady4Py) and the
 * acute:chronic load ratio with 0.8 to 1.3 as the comfortable zone (Gabbett 2016, used by LoadSense). Weights are
 * renormalised over what is actually available; with too little data the estimate says so instead of guessing.
 */
import type { PlannedSession } from './training-plan.ts'

const DAY_MS = 86_400_000
const isoAdd = (iso: string, days: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n))
const avg = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
/** Linear score through points sorted by x; flat outside the range. */
function curve(x: number, points: [number, number][]): number {
  if (x <= points[0][0]) return points[0][1]
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i]
    if (x <= x1) {
      const [x0, y0] = points[i - 1]
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return points[points.length - 1][1]
}

export type DailyInput = {
  day: string
  sleep_seconds: number | null
  hrv_last_night: number | null
  resting_hr: number | null
  body_battery_high?: number | null
}
export type LoadInput = { started_at: string | null; duration_s: number | string | null }

export type ComponentKey = 'sleep' | 'hrv' | 'rhr' | 'load' | 'battery'
export type Component = { key: ComponentKey; label: string; score: number; weight: number; detail: string }
export type Band = 'siap' | 'cukup' | 'rendah' | 'sangat-rendah'
export type ReadinessScore =
  | { score: null; reason: 'no-recent-data' | 'too-little-data' }
  | { score: number; band: Band; components: Component[]; limited: boolean }

const WEIGHT: Record<ComponentKey, number> = { sleep: 30, hrv: 25, load: 20, rhr: 15, battery: 10 }
const MIN_BASELINE_DAYS = 5

export const bandOf = (score: number): Band =>
  score >= 70 ? 'siap' : score >= 50 ? 'cukup' : score >= 35 ? 'rendah' : 'sangat-rendah'

/** Minutes of training per day (all activities), keyed by the local day of the start time (UTC+7). */
function minutesByDay(activities: LoadInput[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const a of activities) {
    const time = a.started_at ? Date.parse(a.started_at) : NaN
    const seconds = Number(a.duration_s)
    if (!Number.isFinite(time) || !(seconds > 0)) continue
    const day = new Date(time + 7 * 3_600_000).toISOString().slice(0, 10)
    map.set(day, (map.get(day) ?? 0) + seconds / 60)
  }
  return map
}

export function readinessScore(daily: DailyInput[], activities: LoadInput[], today: string): ReadinessScore {
  const sorted = [...daily].sort((a, b) => b.day.localeCompare(a.day))
  const latest = sorted[0]
  if (!latest || latest.day < isoAdd(today, -2)) return { score: null, reason: 'no-recent-data' }
  const parts: Component[] = []
  // Each metric uses its newest value from the last two days (sleep and HRV often land on the previous day's row),
  // and its baseline is the owner's other days of the last four weeks.
  const recentDays = sorted.filter(d => d.day >= isoAdd(today, -2))
  const newest = (pick: (d: DailyInput) => number | null | undefined) => {
    const row = recentDays.find(d => pick(d) != null)
    return row ? { row, value: pick(row) as number } : null
  }
  const baseline = (pick: (d: DailyInput) => number | null, except: DailyInput) =>
    sorted
      .filter(d => d !== except)
      .slice(0, 28)
      .map(pick)
      .filter((v): v is number => v !== null)

  const sleep = newest(d => d.sleep_seconds)
  if (sleep) {
    const hours = (n: number) => n / 3600
    const points: [number, number][] = [
      [4, 15],
      [5, 35],
      [6, 60],
      [7, 85],
      [8, 100],
    ]
    const nights = sorted
      .map(d => d.sleep_seconds)
      .filter((v): v is number => v !== null)
      .slice(0, 3)
    const last = curve(hours(sleep.value), points)
    const mean = curve(hours(avg(nights)), points)
    parts.push({
      key: 'sleep',
      label: 'Tidur',
      score: nights.length >= 2 ? 0.6 * last + 0.4 * mean : last,
      weight: WEIGHT.sleep,
      detail: `${hours(sleep.value).toFixed(1).replace('.', ',')} jam semalam`,
    })
  }

  const hrv = newest(d => d.hrv_last_night)
  const hrvBase = hrv ? baseline(d => d.hrv_last_night, hrv.row) : []
  if (hrv && hrvBase.length >= MIN_BASELINE_DAYS) {
    const ratio = hrv.value / avg(hrvBase)
    parts.push({
      key: 'hrv',
      label: 'HRV',
      score: curve(ratio, [
        [0.65, 0],
        [0.8, 40],
        [0.9, 70],
        [1, 100],
      ]),
      weight: WEIGHT.hrv,
      detail: `${Math.round(ratio * 100)}% dari rata-ratamu`,
    })
  }

  const rhr = newest(d => d.resting_hr)
  const rhrBase = rhr ? baseline(d => d.resting_hr, rhr.row) : []
  if (rhr && rhrBase.length >= MIN_BASELINE_DAYS) {
    const diff = rhr.value - avg(rhrBase)
    parts.push({
      key: 'rhr',
      label: 'Denyut istirahat',
      score: curve(diff, [
        [0, 100],
        [3, 70],
        [6, 40],
        [10, 0],
      ]),
      weight: WEIGHT.rhr,
      detail: diff > 0.5 ? `${Math.round(diff)} lebih tinggi dari biasanya` : 'sama atau lebih rendah dari biasanya',
    })
  }

  const battery = newest(d => d.body_battery_high)
  if (battery)
    parts.push({
      key: 'battery',
      label: 'Body Battery',
      score: clamp(battery.value),
      weight: WEIGHT.battery,
      detail: `puncak ${battery.value}`,
    })

  // Training balance: the last 7 days (ending yesterday) against the weekly average of the 28 days before them.
  const minutes = minutesByDay(activities)
  const sum = (from: number, to: number) => {
    let total = 0
    for (let i = from; i <= to; i++) total += minutes.get(isoAdd(today, -i)) ?? 0
    return total
  }
  const acute = sum(1, 7)
  const chronic = sum(1, 28) / 4
  if (chronic >= 60) {
    const ratio = acute / chronic
    parts.push({
      key: 'load',
      label: 'Beban latihan',
      score: curve(ratio, [
        [0.5, 80],
        [0.8, 100],
        [1.3, 100],
        [1.5, 70],
        [1.8, 25],
        [2, 0],
      ]),
      weight: WEIGHT.load,
      detail: `pekan ini ${ratio.toFixed(1).replace('.', ',')}× rata-rata 4 pekan`,
    })
  }

  if (parts.length < 2) return { score: null, reason: 'too-little-data' }
  const total = parts.reduce((s, p) => s + p.weight, 0)
  const score = Math.round(parts.reduce((s, p) => s + p.score * p.weight, 0) / total)
  return { score, band: bandOf(score), components: parts, limited: parts.length < 3 || total < 55 }
}

export type Adjusted = {
  km: number
  kind: PlannedSession['kind'] | 'rest'
  changed: boolean
  note: string | null
}

const FACTOR: Record<Band, number> = { siap: 1, cukup: 0.85, rendah: 0.7, 'sangat-rendah': 0 }

/**
 * What to do with today's planned session given the estimate. The race session is never changed, missed kilometres are
 * never added back, and nothing changes once today's run is already done or when the estimate is missing.
 */
export function adjustSession(session: PlannedSession, result: ReadinessScore, alreadyRan: boolean): Adjusted {
  const same: Adjusted = { km: session.km, kind: session.kind, changed: false, note: null }
  if (result.score === null || alreadyRan) return same
  if (session.kind === 'race')
    return result.band === 'rendah' || result.band === 'sangat-rendah'
      ? { ...same, note: 'Hari event tidak diubah otomatis. Dengarkan tubuhmu dan mulai lebih pelan dari rencana.' }
      : same
  // With only a few signals a very low score is not firm enough to send someone home: treat it as "low" instead.
  const band: Band = result.limited && result.band === 'sangat-rendah' ? 'rendah' : result.band
  const factor = FACTOR[band]
  if (factor === 1) return same
  if (factor === 0)
    return {
      km: 0,
      kind: 'rest',
      changed: true,
      note: 'Kesiapan sangat rendah. Istirahat atau jalan santai hari ini; jarak yang terlewat tidak perlu dikejar.',
    }
  const kind = band === 'rendah' && session.kind === 'quality' ? 'easy' : session.kind
  const km = Math.max(1, Math.round(session.km * factor * 2) / 2)
  return {
    km,
    kind,
    changed: true,
    note:
      kind !== session.kind
        ? 'Sesi tempo diganti easy run yang lebih pendek. Jarak yang terlewat tidak perlu dikejar.'
        : 'Jarak dikurangi sedikit. Jarak yang terlewat tidak perlu dikejar.',
  }
}
