// Unit tests for the plan page helpers. Run: npm test (node --test, native TypeScript).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daysUntil, isRecent, localDay, todayIso, weekDates, weekPattern } from '../src/features/workspace/plan.ts'

test('weekPattern spreads training days and ends the week with the long run', () => {
  assert.deepEqual(weekPattern('3'), ['easy', null, null, 'easy', null, null, 'long'])
  assert.equal(weekPattern('2').filter(Boolean).length, 2)
  assert.equal(weekPattern('6').filter(Boolean).length, 6)
  for (const n of ['2', '3', '4', '5', '6']) assert.equal(weekPattern(n)[6], 'long')
})

test('weekPattern has no sessions when availability is not set or unknown', () => {
  assert.deepEqual(weekPattern(''), Array(7).fill(null))
  assert.deepEqual(weekPattern('9'), Array(7).fill(null))
})

test('weekDates returns Monday to Sunday of the current week', () => {
  assert.deepEqual(weekDates('2026-12-10'), [
    '2026-12-07',
    '2026-12-08',
    '2026-12-09',
    '2026-12-10',
    '2026-12-11',
    '2026-12-12',
    '2026-12-13',
  ])
  assert.equal(weekDates('2026-12-13')[0], '2026-12-07') // Sunday belongs to the week that started Monday
  assert.equal(weekDates('2026-12-14')[0], '2026-12-14')
})

test('todayIso and localDay use UTC+7', () => {
  assert.equal(todayIso(new Date('2026-12-09T18:00:00Z')), '2026-12-10')
  assert.equal(localDay('2026-12-09T18:00:00Z'), '2026-12-10')
  assert.equal(localDay(null), null)
  assert.equal(localDay('bukan tanggal'), null)
})

test('daysUntil counts days to the event and rejects bad dates', () => {
  assert.equal(daysUntil('2026-12-20', '2026-12-10'), 10)
  assert.equal(daysUntil('2026-12-10', '2026-12-10'), 0)
  assert.equal(daysUntil('2026-12-01', '2026-12-10'), -9)
  assert.equal(daysUntil('', '2026-12-10'), null)
  assert.equal(daysUntil('2026-02-31', '2026-12-10'), null)
})

test('isRecent tells fresh syncs from stale or invalid ones', () => {
  const now = new Date('2026-12-10T12:00:00Z')
  assert.equal(isRecent('2026-12-10T05:00:00Z', 36, now), true)
  assert.equal(isRecent('2026-12-08T05:00:00Z', 36, now), false)
  assert.equal(isRecent('bukan waktu', 36, now), false)
})
