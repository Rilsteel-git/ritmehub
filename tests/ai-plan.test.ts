// Tests for validating and applying what the AI suggests. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyAiPlan, planSummary, sanitizeAiOutput, wellnessSummary } from '../src/features/workspace/ai-plan.ts'
import { buildPlan } from '../src/features/workspace/training-plan.ts'

const plan = buildPlan({
  goal: 'Half marathon',
  eventDate: '2027-04-04',
  targetFinishS: 8100,
  availableDays: 3,
  today: '2026-12-10',
  baseline: { weeklyKm: 18, paceSPerKm: 400 },
})!
const starts = plan.weeks.map(w => w.start)

test('sanitize clamps factors, drops bad weeks and trims text', () => {
  const out = sanitizeAiOutput(
    {
      summary: '  Mulai pelan.  ',
      advice: ['a', '', 7, 'b', 'c', 'd', 'e'],
      weeks: [
        { week: 1, factor: 5, note: 'x' },
        { week: 2, factor: 0.1, note: 'y' },
        { week: 2, factor: 1, note: 'duplicate' },
        { week: 999, factor: 1, note: 'out of range' },
        { week: 1.5, factor: 1, note: 'fraction' },
        { week: 3, factor: 'bad', note: 'z' },
      ],
    },
    starts,
  )!
  assert.equal(out.summary, 'Mulai pelan.')
  assert.deepEqual(out.advice, ['a', 'b', 'c', 'd'])
  assert.deepEqual(
    out.weeks.map(w => w.factor),
    [1.1, 0.85, 1],
  )
  assert.deepEqual(
    out.weeks.map(w => w.start),
    [starts[0], starts[1], starts[2]],
  )
})

test('sanitize rejects answers without a summary', () => {
  assert.equal(sanitizeAiOutput(null, starts), null)
  assert.equal(sanitizeAiOutput({ weeks: [] }, starts), null)
  assert.equal(sanitizeAiOutput('text', starts), null)
})

test('applying changes distances within bounds and keeps taper, race and the long run intact', () => {
  const ai = {
    model: 'm',
    generatedAt: 'now',
    summary: 's',
    advice: [],
    weeks: plan.weeks.map(w => ({ start: w.start, factor: 1.1, note: 'n' })),
  }
  const out = applyAiPlan(plan, ai)
  out.weeks.forEach((w, i) => {
    const before = plan.weeks[i]
    if (before.phase === 'taper' || before.phase === 'race') assert.equal(w.km, before.km)
    else assert.ok(w.km <= before.km * 1.1 + 1.5 && w.km >= before.km)
    const long = w.sessions.find(s => s.kind === 'long' || s.kind === 'race')
    if (long) for (const s of w.sessions) assert.ok(long.km >= s.km)
    assert.equal(w.note, 'n')
  })
  assert.equal(applyAiPlan(plan, null), plan)
})

test('the summary sent to the AI has no dates or raw daily rows', () => {
  const wellness = wellnessSummary([
    { day: '2026-12-09', sleep_seconds: 7 * 3600, hrv_last_night: 60, resting_hr: 55 },
    { day: '2026-12-08', sleep_seconds: 6 * 3600, hrv_last_night: 50, resting_hr: 57 },
  ])
  assert.deepEqual(wellness, { daysWithData: 2, sleepHours: 6.5, hrv: 55, restingHr: 56, bodyBatteryPeak: null })
  const text = JSON.stringify(
    planSummary(plan, {
      goal: 'Half marathon',
      targetFinish: '02:15:00',
      availableDays: 3,
      baseline: { weeklyKm: 18, paceSPerKm: 400 },
      wellness,
    }),
  )
  assert.equal(/20\d\d-\d\d-\d\d/.test(text), false)
})
