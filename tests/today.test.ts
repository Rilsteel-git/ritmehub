// The single "what about today" decision. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPlan } from '../src/features/workspace/training-plan.ts'
import { currentPlan, daysSinceSick, decideToday } from '../src/features/workspace/today.ts'

const TODAY = '2026-12-10'
const iso = (back: number) => new Date(Date.parse(`${TODAY}T00:00:00Z`) - back * 86_400_000).toISOString().slice(0, 10)
const daily = Array.from({ length: 10 }, (_, i) => ({
  day: iso(i),
  sleep_seconds: 7.5 * 3600,
  hrv_last_night: 60,
  resting_hr: 55,
  body_battery_high: 80,
  stress_level: 25,
}))
const rule = buildPlan({
  goal: '10K',
  eventDate: '2027-03-14',
  targetFinishS: 3600,
  availableDays: 7 - 3 > 3 ? 4 : 3,
  today: TODAY,
  baseline: { weeklyKm: 20, paceSPerKm: 390 },
})!
// A training day is guaranteed by making today the planned session day of the week.
const plan = {
  ...rule,
  weeks: [{ ...rule.weeks[0], sessions: [{ day: 3, date: TODAY, kind: 'quality' as const, km: 8, pace: null }] }],
}

test('a healthy, rested day keeps the planned session and estimates recovery', () => {
  const t = decideToday({ daily, activities: [], checkins: [], plan, today: TODAY })
  assert.equal(t.advice?.changed, false)
  assert.deepEqual(t.recovery?.hours, [48, 48])
})

test('the check-in decides today: sickness is rest and recovery has no clock', () => {
  const t = decideToday({ daily, activities: [], checkins: [{ day: TODAY, status: 'sakit' }], plan, today: TODAY })
  assert.equal(t.advice?.kind, 'rest')
  assert.equal(t.recovery?.hours, null)
})

test('a run already done today is not adjusted', () => {
  const run = { started_at: `${TODAY}T06:00:00+07:00`, duration_s: 2400 }
  const t = decideToday({ daily, activities: [run], checkins: [{ day: TODAY, status: 'lemas' }], plan, today: TODAY })
  assert.equal(t.ranToday, true)
  assert.equal(t.advice?.changed, false)
})

test('days since sickness and the restarted plan', () => {
  assert.equal(daysSinceSick([], TODAY), null)
  assert.equal(daysSinceSick([{ day: iso(2), status: 'demam' }], TODAY), 2)
  assert.equal(daysSinceSick([{ day: iso(3), status: 'lemas' }], TODAY), null)
  const eased = currentPlan(rule, null, [{ day: iso(1), status: 'sakit' }], TODAY)!
  assert.ok(eased.weeks[0].km < rule.weeks[0].km)
})

test('a past day is scored only from data up to that day, and has no advice', () => {
  const past = decideToday({
    daily,
    activities: [],
    checkins: [{ day: iso(2), status: 'lemas' }],
    plan,
    today: TODAY,
    day: iso(2),
  })
  assert.equal(past.mode, 'past')
  assert.equal(past.symptom, 'lemas')
  assert.equal(past.advice, null)
  assert.notEqual(past.ready.score, null)
})

test('a future day only shows its plan: no readiness, no advice', () => {
  const future = decideToday({ daily, activities: [], checkins: [], plan, today: TODAY, day: '2026-12-12' })
  assert.equal(future.mode, 'future')
  assert.equal(future.ready.score, null)
  assert.equal(future.advice, null)
})

test('distance run on the chosen day is reported', () => {
  const run = { started_at: `${iso(1)}T06:00:00+07:00`, duration_s: 2400, distance_m: 5200 }
  const t = decideToday({ daily, activities: [run], checkins: [], plan, today: TODAY, day: iso(1) })
  assert.equal(t.ranToday, true)
  assert.equal(t.ranKm, 5.2)
})
