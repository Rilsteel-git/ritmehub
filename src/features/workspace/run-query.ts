import { findRun } from './data/runs.ts'
import type { ChartMetric } from './run-stats.ts'

export type RunQuery = { session: string; split: number; chart: ChartMetric; noHr: boolean }

type Params = Record<string, string | string[] | undefined>

/** Reads the run-analysis view from URL search params; unknown values fall back to safe defaults. */
export function parseRunQuery(params: Params): RunQuery {
  const one = (key: string) => (typeof params[key] === 'string' ? params[key] : undefined)
  const run = findRun(one('session'))
  const split = Number(one('split'))
  return {
    session: run.id,
    split: Number.isInteger(split) && split >= 1 && split <= run.pace.length ? split - 1 : 0,
    chart: one('chart') === 'hr' ? 'hr' : 'pace',
    noHr: one('hr') === 'missing',
  }
}

/** Builds the URL for a run-analysis view (split is 0-based here, 1-based in the URL). */
export function runHref(base: string, query: RunQuery, change: Partial<RunQuery> = {}) {
  const next = { ...query, ...change }
  const params = new URLSearchParams({ session: next.session })
  if (next.split) params.set('split', String(next.split + 1))
  if (next.chart === 'hr') params.set('chart', 'hr')
  if (next.noHr) params.set('hr', 'missing')
  return `${base}?${params}`
}
