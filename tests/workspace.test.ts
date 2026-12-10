// Unit tests for the workspace's pure logic. Run: npm test (node --test, native TypeScript).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runFixtures, type RunFixture } from '../src/features/workspace/data/runs.ts'
import {
  addQuestion,
  applyTargets,
  coachAnswer,
  conversation,
  DEFAULT_DEMO_STATE,
  MAX_HISTORY,
  MAX_STORED,
  parseDemoState,
} from '../src/features/workspace/demo.ts'
import {
  historyBounds,
  historySummary,
  parseHistoryQuery,
  runsInRange,
  type HistoryQuery,
} from '../src/features/workspace/history.ts'
import { parseRunQuery, runHref } from '../src/features/workspace/run-query.ts'
import { fmtDuration, fmtPace, runTotals, splitChart } from '../src/features/workspace/run-stats.ts'

const clone = (run: RunFixture): RunFixture => structuredClone(run)

test('session totals: distance, time, distance-weighted pace, full HR coverage', () => {
  const total = runTotals(runFixtures[0])
  assert.ok(Math.abs(total.distance - 8.4) < 1e-9)
  assert.equal(total.seconds, 3390)
  assert.ok(Math.abs((total.pace ?? 0) - 3390 / 8.4) < 1e-9)
  assert.equal(total.hrCoverage, 1)
})

test('formatting: partial split duration and pace rounding', () => {
  const run = runFixtures[0]
  assert.equal(fmtDuration(run.pace[8] * run.distances[8]), '2:40')
  assert.equal(fmtPace(359.7), '6:00')
  assert.equal(fmtPace(null), '—')
})

test('missing HR lowers coverage and is never replaced by zero', () => {
  const partial = clone(runFixtures[0])
  partial.hr[0] = null
  const totals = runTotals(partial)
  assert.ok(totals.hrCoverage > 0 && totals.hrCoverage < 1)
  assert.ok((totals.hr ?? 0) > 0)

  const none = clone(runFixtures[0])
  none.hr.fill(null)
  assert.equal(runTotals(none).hr, null)
  assert.equal(splitChart(none, 'hr'), null)
})

test('split chart breaks the line at missing values', () => {
  const gap = clone(runFixtures[0])
  gap.hr[4] = null
  const chart = splitChart(gap, 'hr')
  assert.ok(chart)
  assert.equal(chart.points[4], null)
  assert.equal(chart.segments.length, 2)
})

test('run query: defaults, 1-based split in the URL, round trip', () => {
  assert.deepEqual(parseRunQuery({}), { session: 'demo-run-09', split: 0, chart: 'pace', noHr: false })
  assert.equal(parseRunQuery({ session: 'nope' }).session, 'demo-run-09')
  assert.equal(parseRunQuery({ split: '99' }).split, 0)
  const query = parseRunQuery({ session: 'demo-run-07', split: '3', chart: 'hr', hr: 'missing' })
  assert.deepEqual(query, { session: 'demo-run-07', split: 2, chart: 'hr', noHr: true })
  const href = runHref('/workspace/run', query)
  assert.deepEqual(parseRunQuery(Object.fromEntries(new URL(href, 'http://x').searchParams)), query)
})

const bounds = (period: HistoryQuery['period'], anchor: string, from = '', to = '') =>
  historyBounds({ period, anchor, from, to })

test('history periods: day, week across years, leap February, month end, year, custom', () => {
  assert.deepEqual(bounds('day', '2026-12-09'), { from: '2026-12-09', to: '2026-12-09' })
  assert.deepEqual(bounds('week', '2027-01-01'), { from: '2026-12-28', to: '2027-01-03' })
  assert.deepEqual(bounds('month', '2028-02-29'), { from: '2028-02-01', to: '2028-02-29' })
  assert.deepEqual(bounds('month', '2026-12-31'), { from: '2026-12-01', to: '2026-12-31' })
  assert.deepEqual(bounds('year', '2026-12-09'), { from: '2026-01-01', to: '2026-12-31' })
  assert.deepEqual(bounds('custom', '2026-12-09', '2026-12-05', '2026-12-09'), { from: '2026-12-05', to: '2026-12-09' })
  assert.throws(() => bounds('custom', '2026-12-09', '2026-12-10', '2026-12-09'))
  assert.throws(() => bounds('month', '2026-02-30'))
})

test('history results: empty day, whole year, two sessions on one day', () => {
  assert.equal(runsInRange(runFixtures, bounds('day', '2026-12-08')).length, 0)
  const year = historySummary(runsInRange(runFixtures, bounds('year', '2026-12-09')))
  assert.equal(year.count, 3)
  assert.equal(year.distance.toFixed(1), '23.4')
  const sameDay = historySummary([runFixtures[0], { ...runFixtures[1], date: runFixtures[0].date }])
  assert.equal(sameDay.count, 2)
  assert.equal(sameDay.days, 1)
})

test('history query from the URL: invalid input falls back with a message', () => {
  const ok = parseHistoryQuery({ period: 'month', anchor: '2026-12-09' })
  assert.equal(ok.error, null)
  assert.deepEqual(ok.bounds, { from: '2026-12-01', to: '2026-12-31' })
  const bad = parseHistoryQuery({ period: 'custom', from: '2026-12-30', to: '2026-12-01' })
  assert.ok(bad.error)
  assert.equal(bad.query.period, 'week')
  assert.equal(parseHistoryQuery({ period: 'decade' }).query.period, 'week')
})

test('targets never overwrite imported profile fields', () => {
  const next = applyTargets(DEFAULT_DEMO_STATE.profile, {
    goal: '10K',
    eventName: ' Jakarta 10K ',
    event: '2027-02-14',
    finish: ' 01:05:00 ',
    available: '3',
  })
  assert.equal(next.name, DEFAULT_DEMO_STATE.profile.name)
  assert.equal(next.sport, DEFAULT_DEMO_STATE.profile.sport)
  assert.equal(next.goal, '10K')
  assert.equal(next.eventName, 'Jakarta 10K')
  assert.equal(next.finish, '01:05:00')
})

test('coach: scripted replies never invent a rest duration', () => {
  assert.match(coachAnswer('istirahat', DEFAULT_DEMO_STATE.profile), /belum bisa menentukan/)
  assert.match(coachAnswer('persiapan event', DEFAULT_DEMO_STATE.profile), /Half marathon/)
  const state = { ...DEFAULT_DEMO_STATE, questions: addQuestion([], '  Apakah tidurku cukup?  ') }
  assert.deepEqual(
    conversation(state).map(m => m.role),
    ['user', 'assistant'],
  )
  assert.equal(conversation(state)[0].text, 'Apakah tidurku cukup?')
})

test('coach history stays small enough for a cookie', () => {
  assert.deepEqual(addQuestion(['a'], '   '), ['a'])
  let questions: string[] = []
  for (let i = 0; i < 40; i++) questions = addQuestion(questions, `pertanyaan ${i} `.repeat(30))
  assert.ok(questions.length <= MAX_HISTORY)
  assert.ok(JSON.stringify(questions).length <= MAX_STORED)
  assert.match(questions.at(-1) ?? '', /pertanyaan 39/)
})

test('stored demo state is parsed defensively', () => {
  assert.deepEqual(parseDemoState(undefined), DEFAULT_DEMO_STATE)
  assert.deepEqual(parseDemoState('{broken'), DEFAULT_DEMO_STATE)
  const parsed = parseDemoState(
    JSON.stringify({ profile: { goal: '5K', name: 42 }, planned: 'yes', questions: ['ok', 7] }),
  )
  assert.equal(parsed.profile.goal, '5K')
  assert.equal(parsed.profile.name, DEFAULT_DEMO_STATE.profile.name)
  assert.equal(parsed.planned, false)
  assert.deepEqual(parsed.questions, ['ok'])
})

test('design tokens: main colour pairs meet WCAG AA contrast (4.5:1)', () => {
  const tokens = JSON.parse(readFileSync(new URL('../design/tokens.json', import.meta.url), 'utf8')) as {
    version: string
    color: Record<string, string>
  }
  assert.equal(tokens.version, '1.0.0')
  const lum = (hex: string) => {
    const [r, g, b] = (hex.slice(1).match(/../g) ?? []).map(s => {
      const n = parseInt(s, 16) / 255
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const pairs = [
    ['text', 'surface'],
    ['textMuted', 'canvas'],
    ['primaryText', 'primary'],
    ['accentText', 'accent'],
    ['green', 'surface'],
    ['successText', 'successBackground'],
    ['warningText', 'warningBackground'],
    ['error', 'errorBackground'],
    ['sidebarText', 'sidebar'],
    ['sidebarActiveText', 'sidebarActive'],
  ]
  for (const [fg, bg] of pairs) {
    const a = lum(tokens.color[fg])
    const b = lum(tokens.color[bg])
    assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `Contrast: ${fg}/${bg}`)
  }
})
