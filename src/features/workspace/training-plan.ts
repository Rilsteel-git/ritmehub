import { weekDates, weekPattern } from './plan.ts'

/**
 * Rule-based training plan from the owner's target and recent running. It is a plain, explainable structure
 * (phases, weekly distance, long run, paces), not coaching advice and not a medical judgement. Everything is
 * computed from the numbers given; nothing is invented when a number is missing.
 */

export const GOAL_KM: Record<string, number> = { '5K': 5, '10K': 10, 'Half marathon': 21.0975, Marathon: 42.195 }

export type Baseline = {
  /** Average running distance per week over the last four weeks. */
  weeklyKm: number
  /** Average pace over those runs in seconds per km, or null without runs. */
  paceSPerKm: number | null
}
export type PlanInput = {
  goal: string
  /** YYYY-MM-DD or null. */
  eventDate: string | null
  targetFinishS: number | null
  /** Training days per week (2 to 6). */
  availableDays: number
  /** Today, YYYY-MM-DD. */
  today: string
  baseline: Baseline
}
export type PaceRange = [fast: number, slow: number]
export type SessionKind = 'easy' | 'long' | 'quality' | 'race'
export type PlannedSession = { day: number; date: string; kind: SessionKind; km: number; pace: PaceRange | null }
export type Phase = 'base' | 'build' | 'peak' | 'taper' | 'race'
export type PlannedWeek = { start: string; phase: Phase; km: number; sessions: PlannedSession[]; note?: string }
export type Paces = { easy: PaceRange | null; long: PaceRange | null; tempo: PaceRange | null; race: number | null }
export type TrainingPlan = {
  weeks: PlannedWeek[]
  /** Weeks from this one to the event week, even when fewer are listed. */
  totalWeeks: number
  paces: Paces
  warnings: string[]
}

const START_KM: Record<number, number> = { 5: 8, 10: 12, 21: 16, 42: 20 }
const PEAK_KM: Record<number, number> = { 5: 30, 10: 40, 21: 55, 42: 70 }
const LONG_CAP_KM: Record<number, number> = { 5: 10, 10: 16, 21: 24, 42: 32 }
const MIN_WEEKS: Record<number, number> = { 5: 4, 10: 6, 21: 8, 42: 12 }
const EASY_OFFSET_S: Record<number, [number, number]> = { 5: [90, 120], 10: [75, 105], 21: [60, 90], 42: [55, 80] }
/** Share of the week's distance that goes into the long run; fewer training days means a bigger share. */
const LONG_SHARE: Record<number, number> = { 2: 0.5, 3: 0.42, 4: 0.36, 5: 0.32, 6: 0.3 }
const DAYS_FACTOR: Record<number, number> = { 2: 0.6, 3: 0.75, 4: 0.9, 5: 1, 6: 1.05 }
const LIST_LIMIT = 16

const bucket = (km: number) => (km < 7 ? 5 : km < 15 ? 10 : km < 30 ? 21 : 42)
const half = (n: number) => Math.round(n * 2) / 2
const DAY_MS = 86_400_000
const isoAdd = (iso: string, days: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)

/** "6:05" style pace from seconds per km. */
export const formatPace = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`
export const formatPaceRange = ([a, b]: PaceRange) => `${formatPace(a)}–${formatPace(b)}`

export function derivePaces(distanceKm: number, targetFinishS: number | null, recentPace: number | null): Paces {
  const key = bucket(distanceKm)
  const race = targetFinishS ? targetFinishS / distanceKm : null
  const [lo, hi] = EASY_OFFSET_S[key]
  const easy: PaceRange | null = race ? [race + lo, race + hi] : recentPace ? [recentPace - 10, recentPace + 20] : null
  return {
    easy,
    long: easy ? [easy[0] + 5, easy[1] + 15] : null,
    tempo: race ? [race + 2, race + 12] : null,
    race,
  }
}

function phaseFor(index: number, total: number, taperWeeks: number): Phase {
  const toEvent = total - 1 - index
  if (toEvent === 0) return 'race'
  if (toEvent <= taperWeeks) return 'taper'
  const before = total - 1 - taperWeeks // weeks before the taper
  if (before - index <= 2 && before >= 5) return 'peak'
  return index < Math.floor(before * 0.35) ? 'base' : 'build'
}

/** Builds the plan from this week up to the event week. Returns null when there is no future event to plan for. */
export function buildPlan(input: PlanInput): TrainingPlan | null {
  const distance = GOAL_KM[input.goal]
  if (!distance) return null
  const days = Math.min(6, Math.max(2, Math.round(input.availableDays)))
  const key = bucket(distance)
  const thisWeek = weekDates(input.today)
  const warnings: string[] = []

  let totalWeeks = 1
  let eventDay = -1
  if (input.eventDate) {
    const last = weekDates(input.eventDate)
    if (input.eventDate < input.today) return null
    totalWeeks =
      Math.round((Date.parse(`${last[0]}T00:00:00Z`) - Date.parse(`${thisWeek[0]}T00:00:00Z`)) / (7 * DAY_MS)) + 1
    eventDay = last.indexOf(input.eventDate)
    if (totalWeeks < MIN_WEEKS[key])
      warnings.push(
        `Waktu persiapan hanya ${totalWeeks} pekan, lebih singkat dari yang umumnya disarankan (${MIN_WEEKS[key]} pekan) untuk ${input.goal}. Sesuaikan ekspektasi dan jangan menaikkan beban lebih cepat dari rencana.`,
      )
  }

  const paces = derivePaces(distance, input.targetFinishS, input.baseline.paceSPerKm)
  if (!input.targetFinishS) warnings.push('Isi target finish agar pace latihan dihitung dari targetmu.')
  if (paces.race && input.baseline.paceSPerKm && paces.race < input.baseline.paceSPerKm * 0.78)
    warnings.push(
      'Pace target jauh lebih cepat dari pace latihanmu belakangan ini. Pertimbangkan target finish yang lebih realistis, lalu perbarui seiring progresmu.',
    )
  if (!input.baseline.weeklyKm)
    warnings.push('Belum ada data lari 4 pekan terakhir, jadi volume awal memakai angka konservatif.')

  const peak = Math.max(START_KM[key], PEAK_KM[key] * (DAYS_FACTOR[days] ?? 1))
  const start = Math.min(peak, Math.max(input.baseline.weeklyKm, START_KM[key]))
  const taperWeeks = key >= 21 ? 2 : 1
  const pattern = weekPattern(String(days))
  const longCap = LONG_CAP_KM[key]

  const weeks: PlannedWeek[] = []
  let level = start
  for (let i = 0; i < Math.min(totalWeeks, LIST_LIMIT); i++) {
    const phase = input.eventDate ? phaseFor(i, totalWeeks, taperWeeks) : 'base'
    const dates = weekDates(isoAdd(thisWeek[0], i * 7))
    let km: number
    if (phase === 'race') km = Math.max(6, level * 0.4)
    else if (phase === 'taper') km = level * (totalWeeks - 1 - i === 1 ? 0.55 : 0.75)
    else if ((i + 1) % 4 === 0) km = level * 0.8
    else {
      if (i > 0) level = Math.min(peak, Math.max(level + 1, level * 1.08))
      km = level
    }
    km = half(km)

    const sessions: PlannedSession[] = []
    const longKm = Math.min(longCap, Math.max(3, half(km * (LONG_SHARE[days] ?? 0.32))))
    const quality = days >= 4 && (phase === 'build' || phase === 'peak')
    const qualityKm = quality ? Math.max(3, half(km * 0.2)) : 0
    const trainDays = pattern.map((kind, d) => (kind ? d : -1)).filter(d => d >= 0)
    const easyDays = trainDays.filter(d => pattern[d] === 'easy')
    const qualityDay = quality ? easyDays[Math.floor(easyDays.length / 2)] : -1
    const easyCount = easyDays.length - (quality ? 1 : 0)
    const easyKm = easyCount > 0 ? Math.max(2, half(Math.max(0, km - longKm - qualityKm) / easyCount)) : 0

    if (phase === 'race') {
      for (const d of easyDays.filter(d => eventDay < 0 || d <= eventDay - 2).slice(0, 2))
        sessions.push({ day: d, date: dates[d], kind: 'easy', km: 3, pace: paces.easy })
      sessions.push({
        day: eventDay,
        date: dates[eventDay],
        kind: 'race',
        km: half(distance * 10) / 10,
        pace: paces.race ? [paces.race, paces.race] : null,
      })
    } else {
      for (const d of trainDays) {
        if (pattern[d] === 'long') sessions.push({ day: d, date: dates[d], kind: 'long', km: longKm, pace: paces.long })
        else if (d === qualityDay)
          sessions.push({ day: d, date: dates[d], kind: 'quality', km: qualityKm, pace: paces.tempo })
        else sessions.push({ day: d, date: dates[d], kind: 'easy', km: easyKm, pace: paces.easy })
      }
    }
    const total = sessions.reduce((sum, s) => sum + s.km, 0)
    weeks.push({ start: dates[0], phase, km: Math.round(total * 10) / 10, sessions })
  }
  return { weeks, totalWeeks, paces, warnings }
}

/** Running baseline from synced activities (last 28 days). Only runs count; rows without distance are ignored. */
export function baselineFrom(
  activities: {
    sport: string | null
    started_at: string | null
    distance_m: number | string | null
    duration_s: number | string | null
  }[],
  today: string,
): Baseline {
  const since = Date.parse(`${isoAdd(today, -28)}T00:00:00+07:00`)
  let meters = 0
  let seconds = 0
  for (const a of activities) {
    if (!a.sport || !/run/i.test(a.sport) || !a.started_at) continue
    const time = Date.parse(a.started_at)
    const d = Number(a.distance_m)
    const s = Number(a.duration_s)
    if (!Number.isFinite(time) || time < since || !(d > 0) || !(s > 0)) continue
    meters += d
    seconds += s
  }
  return {
    weeklyKm: Math.round((meters / 1000 / 4) * 10) / 10,
    paceSPerKm: meters > 0 ? seconds / (meters / 1000) : null,
  }
}

export type Readiness = { level: 'normal' | 'ringan' | 'istirahat' | 'tidak-ada-data'; reasons: string[] }

type DailyInput = {
  day: string
  sleep_seconds: number | null
  hrv_last_night: number | null
  resting_hr: number | null
  body_battery_high?: number | null
}
const avg = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/**
 * A simple recovery read from the last night, compared with the owner's own recent average. This is not Garmin's
 * Training Readiness score; it only uses sleep, HRV and resting heart rate that were actually synced.
 */
export function readiness(daily: DailyInput[], today: string): Readiness {
  const sorted = [...daily].sort((a, b) => b.day.localeCompare(a.day))
  const latest = sorted[0]
  if (!latest || latest.day < isoAdd(today, -2)) return { level: 'tidak-ada-data', reasons: [] }
  const reasons: string[] = []
  if (latest.sleep_seconds !== null && latest.sleep_seconds < 6 * 3600) reasons.push('Tidur semalam kurang dari 6 jam.')
  const before = sorted.slice(1, 8)
  const hrvs = before.map(d => d.hrv_last_night).filter((v): v is number => v !== null)
  if (latest.hrv_last_night !== null && hrvs.length >= 3 && latest.hrv_last_night < avg(hrvs) * 0.85)
    reasons.push('HRV semalam lebih rendah dari rata-rata beberapa hari terakhir.')
  const hrs = before.map(d => d.resting_hr).filter((v): v is number => v !== null)
  if (latest.resting_hr !== null && hrs.length >= 3 && latest.resting_hr > avg(hrs) + 5)
    reasons.push('Denyut istirahat lebih tinggi dari biasanya.')
  // Garmin calls a day's peak of 50 or less "low": the body has not recharged much overnight.
  if (latest.body_battery_high != null && latest.body_battery_high <= 50)
    reasons.push('Body Battery tertinggi hari ini rendah, tubuh belum banyak terisi ulang.')
  return { level: reasons.length >= 2 ? 'istirahat' : reasons.length === 1 ? 'ringan' : 'normal', reasons }
}
