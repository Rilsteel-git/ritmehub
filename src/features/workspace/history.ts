// Date-only filters use UTC arithmetic so DST never shifts a local calendar day.
import type { RunFixture } from './data/runs.ts'
import { runTotals } from './run-stats.ts'

export const PERIODS = [
  { value: 'day', label: 'Harian' },
  { value: 'week', label: 'Mingguan' },
  { value: 'month', label: 'Bulanan' },
  { value: 'year', label: 'Tahunan' },
  { value: 'custom', label: 'Rentang sendiri' },
] as const

export type Period = (typeof PERIODS)[number]['value']

export type HistoryQuery = { period: Period; anchor: string; from: string; to: string }

export const DEFAULT_HISTORY: HistoryQuery = {
  period: 'week',
  anchor: '2026-12-09',
  from: '2026-12-01',
  to: '2026-12-31',
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10)

export function isPeriod(value: unknown): value is Period {
  return PERIODS.some(p => p.value === value)
}

/** A real calendar day written as YYYY-MM-DD (rejects 2026-02-30). */
export function validDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && isoDay(date) === value
}

/** Inclusive date range for a period. Weeks start on Monday; months and years follow the calendar. */
export function historyBounds({ period, anchor, from, to }: HistoryQuery): { from: string; to: string } {
  if (period === 'custom') {
    if (!validDay(from) || !validDay(to) || from > to)
      throw new Error('Tanggal awal harus valid dan tidak melewati tanggal akhir.')
    return { from, to }
  }
  if (!validDay(anchor)) throw new Error('Pilih tanggal acuan yang valid.')
  const date = new Date(`${anchor}T00:00:00Z`)
  switch (period) {
    case 'day':
      return { from: anchor, to: anchor }
    case 'week': {
      date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
      const start = isoDay(date)
      date.setUTCDate(date.getUTCDate() + 6)
      return { from: start, to: isoDay(date) }
    }
    case 'month':
      date.setUTCMonth(date.getUTCMonth() + 1, 0)
      return { from: `${anchor.slice(0, 7)}-01`, to: isoDay(date) }
    case 'year':
      return { from: `${anchor.slice(0, 4)}-01-01`, to: `${anchor.slice(0, 4)}-12-31` }
  }
}

/** Reads the filter from URL search params; invalid input falls back to the defaults with a message. */
export function parseHistoryQuery(params: Record<string, string | string[] | undefined>): {
  query: HistoryQuery
  bounds: { from: string; to: string }
  error: string | null
} {
  const pick = (key: keyof HistoryQuery) => (typeof params[key] === 'string' ? params[key] : undefined)
  const period = pick('period')
  const query: HistoryQuery = {
    period: isPeriod(period) ? period : DEFAULT_HISTORY.period,
    anchor: pick('anchor') ?? DEFAULT_HISTORY.anchor,
    from: pick('from') ?? DEFAULT_HISTORY.from,
    to: pick('to') ?? DEFAULT_HISTORY.to,
  }
  try {
    return { query, bounds: historyBounds(query), error: null }
  } catch (error) {
    return {
      query: DEFAULT_HISTORY,
      bounds: historyBounds(DEFAULT_HISTORY),
      error: error instanceof Error ? error.message : 'Filter tanggal tidak valid.',
    }
  }
}

export function runsInRange(runs: readonly RunFixture[], bounds: { from: string; to: string }): RunFixture[] {
  return runs
    .filter(run => run.date >= bounds.from && run.date <= bounds.to)
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** Totals over sessions; pace is weighted by total distance and time. */
export function historySummary(runs: readonly RunFixture[]) {
  const totals = runs.map(runTotals)
  const distance = totals.reduce((sum, t) => sum + t.distance, 0)
  const seconds = totals.reduce((sum, t) => sum + t.seconds, 0)
  return {
    count: runs.length,
    days: new Set(runs.map(run => run.date)).size,
    distance,
    seconds,
    pace: distance ? seconds / distance : null,
  }
}
