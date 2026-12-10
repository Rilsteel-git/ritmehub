import type { RunFixture } from './data/runs.ts'

/** Seconds per km as m:ss; an em dash when there is no value. */
export function fmtPace(seconds: number | null): string {
  if (seconds == null || !Number.isFinite(seconds)) return '—'
  const rounded = Math.round(seconds)
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`
}

/** Seconds as m:ss (minutes may exceed 59). */
export function fmtDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}`
}

export type RunTotals = {
  /** km */
  distance: number
  /** Moving seconds. */
  seconds: number
  /** Session pace: total time over total distance, not the mean of split paces. */
  pace: number | null
  /** Duration-weighted average over splits that have HR; null when none do. */
  hr: number | null
  /** Share of moving time covered by HR data, 0–1. */
  hrCoverage: number
}

export function runTotals(run: Pick<RunFixture, 'pace' | 'hr' | 'distances'>): RunTotals {
  const splitSeconds = run.pace.map((pace, i) => pace * run.distances[i])
  const distance = run.distances.reduce((sum, d) => sum + d, 0)
  const seconds = splitSeconds.reduce((sum, s) => sum + s, 0)
  let covered = 0
  let weighted = 0
  run.hr.forEach((hr, i) => {
    if (hr == null || !Number.isFinite(hr)) return
    covered += splitSeconds[i]
    weighted += hr * splitSeconds[i]
  })
  return {
    distance,
    seconds,
    pace: distance > 0 ? seconds / distance : null,
    hr: covered ? Math.round(weighted / covered) : null,
    hrCoverage: seconds ? covered / seconds : 0,
  }
}

export type ChartMetric = 'pace' | 'hr'

export type SplitChart = {
  /** Axis labels top → bottom, already formatted. */
  ticks: { y: number; label: string }[]
  /** One point per split; null where the value is missing. */
  points: ({ x: number; y: number } | null)[]
  /** Connected runs of points, broken at missing values. */
  segments: { x: number; y: number }[][]
  totalKm: number
}

/** Chart geometry in a 760×230 viewBox. Faster pace and higher HR are drawn higher. */
export function splitChart(run: RunFixture, metric: ChartMetric): SplitChart | null {
  const values = metric === 'pace' ? run.pace : run.hr
  const valid = values.filter((v): v is number => v != null && Number.isFinite(v))
  if (!valid.length) return null
  const min = Math.floor(Math.min(...valid) / 5) * 5 - 5
  const max = Math.ceil(Math.max(...valid) / 5) * 5 + 5
  const totalKm = runTotals(run).distance
  const isHr = metric === 'hr'
  let km = 0
  const points = values.map((value, i) => {
    km += run.distances[i]
    if (value == null || !Number.isFinite(value)) return null
    const ratio = (isHr ? max - value : value - min) / (max - min)
    return { x: 60 + (km / totalKm) * 650, y: 30 + ratio * 150 }
  })
  const segments: { x: number; y: number }[][] = []
  let current: { x: number; y: number }[] = []
  for (const point of points) {
    if (point) current.push(point)
    else if (current.length) {
      segments.push(current)
      current = []
    }
  }
  if (current.length) segments.push(current)
  const ticks = [0, 0.5, 1].map(r => ({
    y: 30 + r * 150,
    label: isHr ? String(Math.round(max - r * (max - min))) : fmtPace(min + r * (max - min)),
  }))
  return { ticks, points, segments, totalKm }
}
