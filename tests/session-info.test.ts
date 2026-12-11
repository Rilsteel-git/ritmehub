// Duration and recovery estimates. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { durationMinutes, formatDuration, recoveryEstimate } from '../src/features/workspace/session-info.ts'

test('duration is distance times the pace range', () => {
  assert.deepEqual(durationMinutes(5, [543, 573]), [45, 48])
  assert.equal(durationMinutes(5, null), null)
  assert.equal(durationMinutes(0, [500, 600]), null)
  assert.equal(formatDuration([45, 48]), '45–48 mnt')
  assert.equal(formatDuration([62, 70]), '1 j 02 m – 1 j 10 m')
  assert.equal(formatDuration([30, 30]), '30 mnt')
})

test('recovery depends on the kind of session', () => {
  assert.deepEqual(recoveryEstimate('easy', 'siap', null).hours, [24, 24])
  assert.deepEqual(recoveryEstimate('long', 'siap', null).hours, [24, 48])
  assert.deepEqual(recoveryEstimate('quality', 'cukup', null).hours, [48, 48])
})

test('low readiness or feeling weak adds a day, sickness has no clock', () => {
  assert.deepEqual(recoveryEstimate('easy', 'rendah', null).hours, [48, 48])
  assert.deepEqual(recoveryEstimate('easy', 'rendah', 'lemas').hours, [72, 72])
  assert.deepEqual(recoveryEstimate('long', 'siap', 'lemas').hours, [48, 72])
  assert.equal(recoveryEstimate('easy', 'siap', 'sakit').hours, null)
  assert.match(recoveryEstimate('easy', 'siap', 'demam').label, /pulih/)
})

test('a Garmin recovery time wins when there is one', () => {
  const r = recoveryEstimate('easy', 'siap', null, 36)
  assert.deepEqual(r.hours, [36, 36])
  assert.match(r.label, /Garmin/)
})
