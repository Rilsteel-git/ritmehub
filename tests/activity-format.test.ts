// Average pace shown in the activity tables: m:ss per km, only where pace makes sense. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatPace } from '../src/features/activities/format.ts'

test('pace is moving time over distance, as m:ss /km', () => {
  assert.equal(formatPace(4439.75, 2146, 'Run'), '8:03 /km')
  assert.equal(formatPace(10000, 3000, 'Run'), '5:00 /km')
  assert.equal(formatPace('5769.8', '2761', 'Run'), '7:59 /km')
})

test('seconds carry into the minute instead of showing 60', () => {
  // 9:59.6 per km rounds to 10:00, never 9:60.
  assert.equal(formatPace(1000, 599.6, 'Run'), '10:00 /km')
})

test('walks and hikes show pace too; the sport name is matched loosely', () => {
  assert.equal(formatPace(2014.88, 1614, 'Walk'), '13:21 /km')
  assert.equal(formatPace(5000, 2400, 'TrailRun'), '8:00 /km')
  assert.equal(formatPace(5000, 2400, 'Hike'), '8:00 /km')
})

test('no pace for rides or swims, nor for missing or zero values', () => {
  assert.equal(formatPace(20000, 3600, 'Ride'), '—')
  assert.equal(formatPace(1000, 1500, 'Swim'), '—')
  assert.equal(formatPace(0, 1800, 'Run'), '—')
  assert.equal(formatPace(5000, 0, 'Run'), '—')
  assert.equal(formatPace(null, 1800, 'Run'), '—')
  assert.equal(formatPace(5000, null, 'Run'), '—')
  assert.equal(formatPace('abc', 1800, 'Run'), '—')
})

test('an activity without a sport still gets a pace when it has distance and time', () => {
  assert.equal(formatPace(5000, 1500, null), '5:00 /km')
})
