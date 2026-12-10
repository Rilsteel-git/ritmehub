// Unit tests for the rule-based training plan. Run: npm test (node --test, native TypeScript).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  baselineFrom,
  buildPlan,
  derivePaces,
  formatPaceRange,
  readiness,
} from '../src/features/workspace/training-plan.ts'

const base = {
  goal: 'Half marathon',
  targetFinishS: 7200,
  availableDays: 4,
  today: '2026-12-10',
  baseline: { weeklyKm: 20, paceSPerKm: 390 },
}

test('derives paces from the target finish', () => {
  const p = derivePaces(21.0975, 7200, null) // about 5:41 per km race pace
  assert.ok(Math.abs(p.race! - 341.3) < 0.5)
  assert.ok(p.easy![0] > p.race! && p.easy![1] > p.easy![0])
  assert.ok(p.tempo![0] > p.race!)
  assert.equal(formatPaceRange([330, 345]), '5:30–5:45')
})

test('falls back to recent pace, or nothing, without a target', () => {
  assert.deepEqual(derivePaces(10, null, 400).tempo, null)
  assert.ok(derivePaces(10, null, 400).easy)
  assert.equal(derivePaces(10, null, null).easy, null)
})

test('plans weeks up to the event with taper and race week', () => {
  const plan = buildPlan({ ...base, eventDate: '2027-02-14' })!
  assert.equal(plan.totalWeeks, 10)
  assert.equal(plan.weeks.length, 10)
  const phases = plan.weeks.map(w => w.phase)
  assert.equal(phases.at(-1), 'race')
  assert.deepEqual(phases.slice(-3, -1), ['taper', 'taper'])
  const race = plan.weeks.at(-1)!.sessions.at(-1)!
  assert.equal(race.kind, 'race')
  assert.equal(race.date, '2027-02-14')
})

test('weekly distance grows slowly, stays under the cap and has cut-back weeks', () => {
  const plan = buildPlan({ ...base, eventDate: '2027-04-04' })!
  const build = plan.weeks.filter(w => w.phase !== 'taper' && w.phase !== 'race')
  let lastFull = build[0].km
  for (let i = 1; i < build.length; i++) {
    if ((i + 1) % 4 === 0) assert.ok(build[i].km < lastFull, 'cut-back week')
    else {
      // growth is measured against the last full week, because a cut-back week returns to the previous level
      assert.ok(build[i].km <= lastFull * 1.12 + 1, 'no jump above ~10 percent')
      lastFull = build[i].km
    }
  }
  assert.ok(Math.max(...plan.weeks.map(w => w.km)) <= 55 * 0.9 + 4)
  for (const w of plan.weeks) assert.ok(w.sessions.every(s => s.km > 0))
})

test('long run lands on the last training day and never exceeds the cap', () => {
  const plan = buildPlan({ ...base, eventDate: '2027-04-04' })!
  for (const w of plan.weeks.filter(w => w.phase !== 'race')) {
    const long = w.sessions.find(s => s.kind === 'long')!
    assert.equal(long.day, 6)
    assert.ok(long.km <= 24)
  }
})

test('warns about short preparation, missing target and unrealistic pace', () => {
  const short = buildPlan({ ...base, eventDate: '2026-12-20' })!
  assert.ok(short.warnings.some(w => w.includes('singkat')))
  const noTarget = buildPlan({ ...base, targetFinishS: null, eventDate: '2027-02-14' })!
  assert.ok(noTarget.warnings.some(w => w.includes('target finish')))
  const wild = buildPlan({ ...base, targetFinishS: 4800, eventDate: '2027-02-14' })!
  assert.ok(wild.warnings.some(w => w.includes('realistis')))
})

test('no plan for a past event or unknown goal, and one week when there is no date', () => {
  assert.equal(buildPlan({ ...base, eventDate: '2026-12-01' }), null)
  assert.equal(buildPlan({ ...base, goal: 'Ultra', eventDate: '2027-02-14' }), null)
  const open = buildPlan({ ...base, eventDate: null })!
  assert.equal(open.weeks.length, 1)
  assert.equal(open.weeks[0].phase, 'base')
})

test('baseline counts only recent runs', () => {
  const b = baselineFrom(
    [
      { sport: 'running', started_at: '2026-12-08T06:00:00+07:00', distance_m: 8000, duration_s: 2800 },
      { sport: 'running', started_at: '2026-12-01T06:00:00+07:00', distance_m: 12000, duration_s: 4200 },
      { sport: 'cycling', started_at: '2026-12-05T06:00:00+07:00', distance_m: 30000, duration_s: 3600 },
      { sport: 'running', started_at: '2026-09-01T06:00:00+07:00', distance_m: 20000, duration_s: 7000 },
      { sport: 'running', started_at: null, distance_m: 5000, duration_s: 1800 },
    ],
    '2026-12-10',
  )
  assert.equal(b.weeklyKm, 5)
  assert.equal(Math.round(b.paceSPerKm!), 350)
  assert.deepEqual(baselineFrom([], '2026-12-10'), { weeklyKm: 0, paceSPerKm: null })
})

test('readiness compares last night with your own recent days and handles missing data', () => {
  const day = (d: string, sleep: number | null, hrv: number | null, hr: number | null) => ({
    day: d,
    sleep_seconds: sleep,
    hrv_last_night: hrv,
    resting_hr: hr,
  })
  const history = [
    day('2026-12-09', 7 * 3600, 60, 55),
    day('2026-12-08', 7 * 3600, 62, 54),
    day('2026-12-07', 7 * 3600, 58, 56),
  ]
  assert.equal(readiness([day('2026-12-10', 7.5 * 3600, 60, 55), ...history], '2026-12-10').level, 'normal')
  assert.equal(readiness([day('2026-12-10', 5 * 3600, 60, 55), ...history], '2026-12-10').level, 'ringan')
  assert.equal(readiness([day('2026-12-10', 5 * 3600, 40, 55), ...history], '2026-12-10').level, 'istirahat')
  assert.equal(readiness([], '2026-12-10').level, 'tidak-ada-data')
  assert.equal(readiness([day('2026-12-05', 7 * 3600, 60, 55)], '2026-12-10').level, 'tidak-ada-data')
})

test('the long run is the longest session of the week for every number of training days', () => {
  for (const availableDays of [2, 3, 4, 5, 6]) {
    const plan = buildPlan({ ...base, availableDays, eventDate: '2027-04-04' })!
    for (const w of plan.weeks.filter(w => w.phase === 'base' || w.phase === 'build' || w.phase === 'peak')) {
      const long = w.sessions.find(s => s.kind === 'long')!
      for (const s of w.sessions) assert.ok(long.km >= s.km, `${availableDays} days, week ${w.start}`)
    }
  }
})

test('a low Body Battery peak counts as a recovery signal', () => {
  const day = { day: '2026-12-10', sleep_seconds: 8 * 3600, hrv_last_night: null, resting_hr: null }
  assert.equal(readiness([{ ...day, body_battery_high: 90 }], '2026-12-10').level, 'normal')
  const low = readiness([{ ...day, body_battery_high: 40 }], '2026-12-10')
  assert.equal(low.level, 'ringan')
  assert.equal(low.reasons.length, 1)
})
