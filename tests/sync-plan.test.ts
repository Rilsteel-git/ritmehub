// How far back a sync reaches. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activityLimit, wellnessWindows } from '../src/features/garmin/sync-plan.ts'

const NOW = new Date('2026-12-10T00:00:00Z')

test('a short history is backfilled with two consecutive 28-day windows', () => {
  const windows = wellnessWindows(14, NOW)
  assert.equal(windows.length, 2)
  assert.deepEqual(
    windows.map(w => [w.days, w.end.toISOString().slice(0, 10)]),
    [
      [28, '2026-12-10'],
      [28, '2026-11-12'],
    ],
  )
})

test('a full history only refreshes the last two weeks', () => {
  assert.deepEqual(wellnessWindows(28, NOW), [{ days: 14, end: NOW }])
  assert.equal(wellnessWindows(60, NOW).length, 1)
})

test('activities are backfilled only while there are few stored', () => {
  assert.equal(activityLimit(0), 100)
  assert.equal(activityLimit(29), 100)
  assert.equal(activityLimit(30), 30)
})
