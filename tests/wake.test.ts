// Tests for reading the wake-up time out of Garmin sleep data. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatClock, summarizeWake, wakeFromSleep, wakeMinutes } from '../src/features/garmin/wake.ts'

const at = (hh: number, mm: number) => Date.UTC(2026, 11, 9, hh, mm)

test('local timestamps read as UTC give the clock time on the wrist', () => {
  assert.equal(wakeMinutes(at(5, 30)), 330)
  assert.equal(wakeMinutes('nope'), null)
  assert.equal(wakeMinutes(0), null)
})

test('only plausible mornings count as a wake-up', () => {
  assert.equal(wakeFromSleep({ sleepEndTimestampLocal: at(6, 10) }), 370)
  assert.equal(wakeFromSleep({ sleepEndTimestampLocal: at(1, 0) }), null)
  assert.equal(wakeFromSleep({ sleepEndTimestampLocal: at(15, 0) }), null)
  assert.equal(wakeFromSleep(null), null)
})

test('the sync time is one hour after the average wake time', () => {
  const s = summarizeWake([330, 345, 360])!
  assert.equal(s.wake, 345)
  assert.equal(s.sync, 405)
  assert.equal(formatClock(s.sync), '06.45')
  assert.equal(summarizeWake([]), null)
})
