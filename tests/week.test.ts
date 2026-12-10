// Unit tests for the week-by-week distance used on the dashboard. Run: npm test (node --test, native TypeScript).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { weekDistances, weekStart } from '../src/features/activities/week.ts'

test('weeks start on Monday, read in UTC+7', () => {
  assert.equal(weekStart(new Date('2026-12-10T05:00:00Z')), '2026-12-07') // Thursday
  assert.equal(weekStart(new Date('2026-12-07T00:30:00+07:00')), '2026-12-07') // Monday just after midnight
  assert.equal(weekStart(new Date('2026-12-13T23:30:00+07:00')), '2026-12-07') // Sunday night
  assert.equal(weekStart(new Date('2026-12-13T17:30:00Z')), '2026-12-14') // Sunday 24:30 local is already Monday
})

test('sums distance per local day and ignores other weeks and bad rows', () => {
  const week = weekDistances(
    [
      { started_at: '2026-12-09T00:30:00+07:00', distance_m: 5000 },
      { started_at: '2026-12-09T18:00:00+07:00', distance_m: '3400' },
      { started_at: '2026-12-06T20:00:00+07:00', distance_m: 9000 },
      { started_at: null, distance_m: 4000 },
      { started_at: '2026-12-10T06:00:00+07:00', distance_m: null },
    ],
    new Date('2026-12-10T05:00:00Z'),
  )
  assert.equal(week.start, '2026-12-07')
  assert.equal(week.end, '2026-12-13')
  assert.equal(week.days.length, 7)
  assert.equal(week.days[2].day, '2026-12-09')
  assert.ok(Math.abs(week.days[2].km - 8.4) < 1e-9)
  assert.equal(week.days[3].km, 0)
  assert.ok(Math.abs(week.totalKm - 8.4) < 1e-9)
})
