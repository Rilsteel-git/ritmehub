/*
 * Ritme's own readiness estimate (0 to 100) and the adjustment it suggests for today's session.
 *
 * It is NOT Garmin's Training Readiness: Garmin's formula is not published and its score is not available through the
 * Personal API. This borrows ideas from open, documented sources: a weighted composite of sleep, HRV, resting heart
 * rate, stress, Body Battery and training balance (Intervals Companion), baselines from the owner's own recent days
 * (ImReady4Py) and the acute:chronic load ratio with 0.8 to 1.3 as the comfortable zone (Gabbett 2016, used by
 * LoadSense). Weights are renormalised over what is actually available; with too little data the estimate says so
 * instead of guessing. A symptom check-in (fever, sick) always overrides the numbers: the body says rest.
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
  /** The newest Body Battery reading of the day, as the watch shows it. Older rows only have the day's high. */
  body_battery_latest?: number | null
  stress_level?: number | null
}
export type LoadInput = {
  started_at: string | null
  duration_s: number | string | null
  /** Effort 1 to 10 typed in by hand (session-RPE). Wins over the estimate when present. */
  rpe?: number | null
  /** The watch's aerobic training stress, 0 to 5. Estimates the effort when no RPE was typed. */
  aerobic_stress?: number | null
}
/** RPE assumed when nothing is known; load units are minutes at this effort, so such data reads as plain minutes. */
export const DEFAULT_RPE = 5

/**
 * How hard a session was, 1 to 10, without asking the runner: a typed RPE if there is one, otherwise the watch's aerobic
 * training stress (0 to 5) scaled by 2.2, a rule of thumb rather than a measurement (2.8 reads as 6, 3.4 as 7). Null when
 * neither exists, so callers can tell "estimated" from "assumed moderate".
 */
export function estimateEffort(a: Pick<LoadInput, 'rpe' | 'aerobic_stress'>): number | null {
  const rpe = Number(a.rpe)
  if (rpe >= 1 && rpe <= 10) return rpe
  const stress = Number(a.aerobic_stress)
  return stress > 0 ? Math.min(10, Math.max(1, Math.round(stress * 2.2))) : null
}

export type Symptom = 'sehat' | 'lemas' | 'demam' | 'sakit'
export type ComponentKey = 'sleep' | 'hrv' | 'rhr' | 'load' | 'battery' | 'stress'
export type Gap = { key: ComponentKey; label: string; note: string }
/** The order the components are listed in, and their labels, whether or not each could be computed. */
export const COMPONENT_ORDER: { key: ComponentKey; label: string }[] = [
  { key: 'sleep', label: 'Tidur' },
  { key: 'hrv', label: 'HRV' },
  { key: 'rhr', label: 'Denyut istirahat' },
  { key: 'battery', label: 'Body Battery' },
  { key: 'stress', label: 'Stres' },
  { key: 'load', label: 'Beban latihan' },
]

/**
 * `score` is how good the reading is for training (0 to 100, higher is better) and drives the colour and the total.
 * `value` is the number to show, on Garmin's own 0 to 100 scale and in its direction: stress and training load read
 * higher when worse, Body Battery higher when better.
 */
export type Component = {
  key: ComponentKey
  label: string
  score: number
  value: number
  weight: number
  detail: string
}
export type Band = 'siap' | 'cukup' | 'rendah' | 'sangat-rendah'
export type ReadinessScore =
  | { score: null; reason: 'no-recent-data' | 'too-little-data' }
  | {
      score: number
      band: Band
      components: Component[]
      /** Components that could not be computed, each with the reason, so the card can show them with a note. */
      gaps: Gap[]
      limited: boolean
      conflicts: string[]
    }

const WEIGHT: Record<ComponentKey, number> = { sleep: 30, hrv: 25, load: 20, rhr: 15, battery: 10, stress: 10 }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const dayLabel = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`
const MIN_BASELINE_DAYS = 5
/** Highest score allowed when last night's sleep is missing: the top of "cukup", never "siap". */
const MAX_WITHOUT_SLEEP = 69

export const bandOf = (score: number): Band =>
  score >= 70 ? 'siap' : score >= 50 ? 'cukup' : score >= 35 ? 'rendah' : 'sangat-rendah'

/**
 * Training load per day, keyed by the local day of the start time (UTC+7): minutes × RPE / 5 (session-RPE, Foster 2001,
 * scaled so a moderate effort counts as its plain minutes). Hard sessions weigh more than easy ones of the same length.
 */
export function loadByDay(activities: LoadInput[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const a of activities) {
    const time = a.started_at ? Date.parse(a.started_at) : NaN
    const seconds = Number(a.duration_s)
    if (!Number.isFinite(time) || !(seconds > 0)) continue
    const effort = estimateEffort(a) ?? DEFAULT_RPE
    const day = new Date(time + 7 * 3_600_000).toISOString().slice(0, 10)
    map.set(day, (map.get(day) ?? 0) + (seconds / 60) * (effort / DEFAULT_RPE))
  }
  return map
}

/** Load of the last four 7-day blocks ending yesterday (oldest first) and what share of the activities had an RPE. */
export function weeklyLoad(activities: LoadInput[], today: string) {
  const byDay = loadByDay(activities)
  const weeks = [3, 2, 1, 0].map(k => {
    let total = 0
    for (let i = 1; i <= 7; i++) total += byDay.get(isoAdd(today, -(k * 7 + i))) ?? 0
    return Math.round(total)
  })
  const dated = activities.filter(a => Number(a.duration_s) > 0)
  const rated = dated.filter(a => estimateEffort(a) !== null).length
  const average = weeks.reduce((s, w) => s + w, 0) / 4
  return {
    weeks,
    average: Math.round(average),
    ratio: average > 0 ? weeks[3] / average : null,
    rated,
    total: dated.length,
  }
}

/**
 * Readings that contradict each other usually mean the watch has not finished syncing the night or wore badly, not that
 * the body changed. They are named in the UI and lower the confidence; they are never used silently.
 */
export function dataConflicts(sorted: DailyInput[], today: string): string[] {
  const out: string[] = []
  const recent = sorted.filter(d => d.day >= isoAdd(today, -1))
  const sleep = recent.find(d => d.sleep_seconds != null)
  const battery = recent.find(d => d.body_battery_high != null)
  if (sleep && sleep.sleep_seconds! < 3 * 3600)
    out.push('Tidur tercatat kurang dari 3 jam. Mungkin baru sebagian yang tersinkron.')
  else if (sleep && battery && sleep.sleep_seconds! < 5 * 3600 && battery.body_battery_high! > 80)
    out.push(
      'Tidur tercatat kurang dari 5 jam, tetapi Body Battery tinggi. Data tidur atau pemulihan mungkin belum lengkap.',
    )
  const rhr = sorted.filter(d => d.resting_hr != null)
  if (rhr.length >= 2 && rhr[0].day >= isoAdd(today, -2) && rhr[0].day === isoAdd(rhr[1].day, 1)) {
    const jump = Math.abs(rhr[0].resting_hr! - rhr[1].resting_hr!)
    if (jump > 10) out.push(`Denyut istirahat berubah ${jump} bpm dalam sehari. Bisa jadi bacaan jam tidak akurat.`)
  }
  return out
}

export function readinessScore(daily: DailyInput[], activities: LoadInput[], today: string): ReadinessScore {
  const sorted = [...daily].sort((a, b) => b.day.localeCompare(a.day))
  const latest = sorted[0]
  if (!latest || latest.day < isoAdd(today, -2)) return { score: null, reason: 'no-recent-data' }
  const parts: Component[] = []
  // Each metric uses its newest value (sleep and HRV from today or yesterday only, the rest from the last two days;
  // sleep and HRV often land on the previous day's row) and is labelled with its date when it is not today's. Its
  // baseline is the owner's other days of the last four weeks.
  const newest = (pick: (d: DailyInput) => number | null | undefined, maxAgeDays = 2) => {
    const row = sorted.find(d => d.day >= isoAdd(today, -maxAgeDays) && pick(d) != null)
    return row ? { row, value: pick(row) as number } : null
  }
  const baseline = (pick: (d: DailyInput) => number | null, except: DailyInput) =>
    sorted
      .filter(d => d !== except)
      .slice(0, 28)
      .map(pick)
      .filter((v): v is number => v !== null)

  // Garmin files a night under the day it ends, so a night on yesterday's row is not last night. It is still the latest
  // night the watch recorded, so it is shown and used, but labelled with its date, and a day without a night of its own
  // is capped below (see MAX_WITHOUT_SLEEP).
  const onToday = (pick: (d: DailyInput) => number | null | undefined) => {
    const row = sorted.find(d => d.day === today && pick(d) != null)
    return row ? { row, value: pick(row) as number } : null
  }
  const sleep = newest(d => d.sleep_seconds, 1)
  const when = (day: string) => (day === today ? 'semalam' : dayLabel(day))
  if (sleep) {
    const hours = (n: number) => n / 3600
    const points: [number, number][] = [
      [4, 15],
      [5, 35],
      [6, 60],
      [7, 85],
      [8, 100],
    ]
    // Only consecutive nights count: the night itself and the two before it, never older nights across a gap.
    const nights = sorted
      .filter(d => d.day <= sleep.row.day && d.day >= isoAdd(sleep.row.day, -2))
      .map(d => d.sleep_seconds)
      .filter((v): v is number => v !== null)
    const last = curve(hours(sleep.value), points)
    const mean = curve(hours(avg(nights)), points)
    parts.push({
      key: 'sleep',
      label: 'Tidur',
      score: nights.length >= 2 ? 0.6 * last + 0.4 * mean : last,
      value: Math.round(nights.length >= 2 ? 0.6 * last + 0.4 * mean : last),
      weight: WEIGHT.sleep,
      detail: `${hours(sleep.value).toFixed(1).replace('.', ',')} jam (tidur ${when(sleep.row.day)}${sleep.row.day === today ? '' : ', malam tadi belum tercatat'})`,
    })
  }

  const hrv = newest(d => d.hrv_last_night, 1)
  const hrvBase = hrv ? baseline(d => d.hrv_last_night, hrv.row) : []
  if (hrv && hrvBase.length >= MIN_BASELINE_DAYS) {
    const ratio = hrv.value / avg(hrvBase)
    const score = curve(ratio, [
      [0.65, 0],
      [0.8, 40],
      [0.9, 70],
      [1, 100],
    ])
    parts.push({
      key: 'hrv',
      label: 'HRV',
      score,
      value: Math.round(score),
      weight: WEIGHT.hrv,
      detail: `${Math.round(ratio * 100)}% dari rata-ratamu (${when(hrv.row.day)})`,
    })
  }

  const rhr = newest(d => d.resting_hr)
  const rhrBase = rhr ? baseline(d => d.resting_hr, rhr.row) : []
  if (rhr && rhrBase.length >= MIN_BASELINE_DAYS) {
    const diff = rhr.value - avg(rhrBase)
    const score = curve(diff, [
      [0, 100],
      [3, 70],
      [6, 40],
      [10, 0],
    ])
    parts.push({
      key: 'rhr',
      label: 'Denyut istirahat',
      score,
      value: Math.round(score),
      weight: WEIGHT.rhr,
      detail: diff > 0.5 ? `${Math.round(diff)} lebih tinggi dari biasanya` : 'sama atau lebih rendah dari biasanya',
    })
  }

  // Body Battery as the watch shows it now: today's newest reading. Rows from before that was stored only have the day's
  // high, which on a day that starts drained is reached at midnight and says nothing about now, so they are labelled.
  const batteryNow = onToday(d => d.body_battery_latest)
  const battery = batteryNow ?? newest(d => d.body_battery_high)
  if (battery) {
    const high = battery.row.body_battery_high
    parts.push({
      key: 'battery',
      label: 'Body Battery',
      score: clamp(battery.value),
      value: Math.round(clamp(battery.value)),
      weight: WEIGHT.battery,
      detail: batteryNow
        ? `saat ini ${battery.value}${high != null ? ` · puncak hari ini ${high}` : ''}`
        : `puncak ${battery.value} (nilai saat ini belum tersinkron)`,
    })
  }

  const stress = newest(d => d.stress_level)
  if (stress) {
    // Garmin's own bands: 0 to 25 rest, 26 to 50 low, 51 to 75 medium, 76 to 100 high.
    const level =
      stress.value <= 25 ? 'istirahat' : stress.value <= 50 ? 'rendah' : stress.value <= 75 ? 'sedang' : 'tinggi'
    parts.push({
      key: 'stress',
      label: 'Stres',
      score: curve(stress.value, [
        [25, 100],
        [40, 85],
        [55, 60],
        [75, 25],
        [100, 0],
      ]),
      value: Math.round(clamp(stress.value)),
      weight: WEIGHT.stress,
      detail: `${level} · rata-rata ${stress.value} dari 100${stress.row.day === today ? ' (hari ini, bisa belum penuh)' : ''}`,
    })
  }

  // Training balance: the last 7 days (ending yesterday) against the weekly average of the last 28 days ending
  // yesterday. The 28 days include those 7, as in the common coupled acute:chronic ratio.
  const minutes = loadByDay(activities)
  const sum = (from: number, to: number) => {
    let total = 0
    for (let i = from; i <= to; i++) total += minutes.get(isoAdd(today, -i)) ?? 0
    return total
  }
  const acute = sum(1, 7)
  const chronic = sum(1, 28) / 4
  if (chronic >= 60) {
    const ratio = acute / chronic
    // Shown on a 0 to 100 index like Garmin's other figures: 0 is no load, 50 the usual week, 100 twice the usual.
    const index = Math.round(clamp(ratio * 50))
    const word = ratio < 0.8 ? 'ringan' : ratio <= 1.3 ? 'biasa' : ratio <= 1.5 ? 'agak berat' : 'berat'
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
      value: index,
      weight: WEIGHT.load,
      detail: `${word} · pekan ini ${ratio.toFixed(1).replace('.', ',')}× rata-rata 4 pekan${activities.some(a => estimateEffort(a) !== null) ? '' : ' (durasi saja, belum ada data usaha)'}`,
    })
  }

  if (parts.length < 2) return { score: null, reason: 'too-little-data' }
  const total = parts.reduce((s, p) => s + p.weight, 0)
  const raw = Math.round(parts.reduce((s, p) => s + p.score * p.weight, 0) / total)
  const conflicts = dataConflicts(sorted, today)
  // Without a night recorded today the estimate cannot see last night, and it never says "siap".
  const noSleep = sleep?.row.day !== today
  if (noSleep)
    conflicts.unshift(
      latest.day === today
        ? 'Tidur malam ini belum tercatat di Garmin (jam mungkin tidak dipakai saat tidur, atau belum tersinkron). Skor dihitung tanpa tidur dan dibatasi.'
        : 'Data hari ini belum masuk dari Garmin, jadi tidur malam ini belum ada. Skor dihitung tanpa tidur dan dibatasi.',
    )
  const score = noSleep ? Math.min(raw, MAX_WITHOUT_SLEEP) : raw
  const have = new Set(parts.map(p => p.key))
  const days = (pick: (d: DailyInput) => number | null | undefined) => sorted.filter(d => pick(d) != null).length
  const notes: Record<ComponentKey, string> = {
    sleep: 'Belum ada data tidur dari jam',
    hrv:
      days(d => d.hrv_last_night) === 0
        ? 'Belum ada data HRV dari jam.'
        : `Dinilai terhadap rata-rata HRV-mu. Butuh ${MIN_BASELINE_DAYS} hari data sebelumnya, baru ada ${Math.max(days(d => d.hrv_last_night) - 1, 0)}.`,
    rhr:
      days(d => d.resting_hr) === 0
        ? 'Belum ada data denyut istirahat.'
        : `Dinilai terhadap rata-rata denyut istirahatmu. Butuh ${MIN_BASELINE_DAYS} hari data sebelumnya, baru ada ${Math.max(days(d => d.resting_hr) - 1, 0)}.`,
    battery: 'Belum ada data Body Battery',
    stress: 'Belum ada data stres',
    load: 'Butuh rata-rata lari sedikitnya 60 menit per pekan dalam 4 pekan terakhir',
  }
  const gaps = COMPONENT_ORDER.filter(c => !have.has(c.key)).map(c => ({ ...c, note: notes[c.key] }))
  return {
    score,
    band: bandOf(score),
    components: parts,
    gaps,
    limited: parts.length < 3 || total < 55 || conflicts.length > 0,
    conflicts,
  }
}

export type Adjusted = {
  km: number
  kind: PlannedSession['kind'] | 'rest'
  changed: boolean
  note: string | null
}

const FACTOR: Record<Band, number> = { siap: 1, cukup: 0.85, rendah: 0.7, 'sangat-rendah': 0 }
const ORDER: Band[] = ['siap', 'cukup', 'rendah', 'sangat-rendah']
const SICK_NOTE =
  'Kamu mencatat demam atau sakit: istirahat penuh hari ini. Latihan baru dilanjutkan setelah pulih; bila gejalanya berat atau berlangsung lama, periksakan ke tenaga kesehatan.'

/**
 * What to do with today's planned session given the estimate and the symptom check-in. Fever or sickness always means
 * rest. The race session is never changed automatically, missed kilometres are never added back, and nothing changes
 * once today's run is already done.
 */
export function adjustSession(
  session: PlannedSession,
  result: ReadinessScore,
  alreadyRan: boolean,
  symptom: Symptom | null = null,
): Adjusted {
  const same: Adjusted = { km: session.km, kind: session.kind, changed: false, note: null }
  if (alreadyRan) return same
  if (symptom === 'demam' || symptom === 'sakit')
    return session.kind === 'race'
      ? { ...same, note: `${SICK_NOTE} Hari event tidak diubah otomatis, tapi jangan berlari dengan demam atau sakit.` }
      : { km: 0, kind: 'rest', changed: true, note: SICK_NOTE }

  let band: Band | null = result.score === null ? null : result.band
  // Feeling weak caps the day at "rendah" even when the numbers look fine, and with a low score on top it is a rest day.
  if (symptom === 'lemas') band = band === null || ORDER.indexOf(band) < 2 ? 'rendah' : 'sangat-rendah'
  if (band === null) return same
  const prefix = symptom === 'lemas' ? 'Kamu mencatat badan lemas. ' : ''
  const swap = symptom === 'lemas' ? ' Istirahat atau jalan santai juga pilihan yang baik hari ini.' : ''
  const thin = result.score !== null && result.limited ? ' Datanya masih sedikit, jadi ini perkiraan kasar.' : ''

  if (session.kind === 'race')
    return band === 'rendah' || band === 'sangat-rendah'
      ? {
          ...same,
          note: `${prefix}Hari event tidak diubah otomatis. Dengarkan tubuhmu dan mulai lebih pelan dari rencana.`,
        }
      : same
  const factor = FACTOR[band]
  if (factor === 1) return same
  if (factor === 0)
    return {
      km: 0,
      kind: 'rest',
      changed: true,
      note:
        symptom === 'lemas'
          ? `${prefix}Dengan kesiapan yang juga rendah, istirahat atau jalan santai hari ini; jarak yang terlewat tidak perlu dikejar.${thin}`
          : `Kesiapan sangat rendah. Istirahat atau jalan santai hari ini; jarak yang terlewat tidak perlu dikejar.${thin}`,
    }
  const kind = band === 'rendah' && session.kind === 'quality' ? 'easy' : session.kind
  return {
    km: Math.max(1, Math.round(session.km * factor * 2) / 2),
    kind,
    changed: true,
    note:
      prefix +
      (kind !== session.kind
        ? 'Sesi pace target diganti easy run yang lebih pendek. Jarak yang terlewat tidak perlu dikejar.'
        : 'Jarak dikurangi sedikit. Jarak yang terlewat tidak perlu dikejar.') +
      swap +
      thin,
  }
}
