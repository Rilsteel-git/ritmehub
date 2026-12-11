// Unit tests for the finish time conversion used by saved targets. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { finishToSeconds, secondsToFinish } from '../src/features/workspace/targets.ts'

test('finish time round trips between text and seconds', () => {
  assert.equal(finishToSeconds('02:15:00'), 8100)
  assert.equal(finishToSeconds('2:15:00'), 8100)
  assert.equal(secondsToFinish(8100), '02:15:00')
  assert.equal(secondsToFinish(finishToSeconds('00:45:30')), '00:45:30')
})

test('empty or invalid finish times are null, never zero', () => {
  for (const value of ['', '  ', '2:75:00', 'abc', '00:00:00', '1:2:3']) assert.equal(finishToSeconds(value), null)
  assert.equal(secondsToFinish(null), '')
  assert.equal(secondsToFinish(0), '')
})
