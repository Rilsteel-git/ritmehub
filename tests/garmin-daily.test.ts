// Unit tests for turning Garmin wellness answers into daily rows. Run: npm test (node --test, native TypeScript).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mapDaily, recentDays } from '../src/features/garmin/map-daily.ts'

const USER = '00000000-0000-4000-8000-000000000000'

test('merges every endpoint into one row per day', () => {
  const rows = mapDaily(USER, {
    steps: [{ calendarDate: '2026-12-09', totalSteps: 8123, totalDistance: 6400.5, stepGoal: 7000 }],
    stress: [{ calendarDate: '2026-12-09', values: { overallStressLevel: 31.4 } }],
    hrv: { hrvSummaries: [{ calendarDate: '2026-12-09', lastNightAvg: 48, status: 'BALANCED' }] },
    sleep: [
      {
        calendarDate: '2026-12-09',
        sleepTimeSeconds: 27000,
        deepSleepSeconds: 4000,
        lightSleepSeconds: 15000,
        remSleepSeconds: 6000,
        awakeSleepSeconds: 2000,
      },
    ],
    heartRate: { '2026-12-09': { restingHeartRate: 54, minHeartRate: 48, maxHeartRate: 132 } },
  })
  assert.equal(rows.length, 1)
  assert.deepEqual(
    { ...rows[0], raw: undefined },
    {
      user_id: USER,
      day: '2026-12-09',
      steps: 8123,
      distance_m: 6400.5,
      step_goal: 7000,
      sleep_seconds: 27000,
      deep_seconds: 4000,
      light_seconds: 15000,
      rem_seconds: 6000,
      awake_seconds: 2000,
      resting_hr: 54,
      min_hr: 48,
      max_hr: 132,
      stress_level: 31,
      hrv_last_night: 48,
      hrv_status: 'BALANCED',
      body_battery_high: null,
      body_battery_low: null,
      body_battery_latest: null,
      body_battery_charged: null,
      body_battery_drained: null,
      raw: undefined,
    },
  )
})

test('missing values stay null, never zero', () => {
  const [row] = mapDaily(USER, { steps: [{ calendarDate: '2026-12-08', totalSteps: 100 }] })
  assert.equal(row.steps, 100)
  assert.equal(row.distance_m, null)
  assert.equal(row.sleep_seconds, null)
  assert.equal(row.resting_hr, null)
  assert.equal(row.stress_level, null)
})

test('skips sleep records without data and days Garmin has nothing for', () => {
  const rows = mapDaily(USER, {
    sleep: [{ calendarDate: '2026-12-01', sleepTimeSeconds: null, deepSleepSeconds: null }],
    heartRate: { '2026-12-02': { restingHeartRate: null } },
  })
  assert.deepEqual(rows, [])
})

test('ignores malformed input and bad dates without throwing', () => {
  const rows = mapDaily(USER, {
    steps: 'nope',
    stress: [null, 3, { calendarDate: 'not-a-date', values: { overallStressLevel: 10 } }],
    hrv: { hrvSummaries: 'x' },
    heartRate: { 'bad-day': { restingHeartRate: 60 } },
  })
  assert.deepEqual(rows, [])
})

test('rows are sorted by day and keep only the heart-rate summary in raw', () => {
  const rows = mapDaily(USER, {
    steps: [
      { calendarDate: '2026-12-10', totalSteps: 2 },
      { calendarDate: '2026-12-09', totalSteps: 1 },
    ],
    heartRate: { '2026-12-09': { restingHeartRate: 55, heartRateValues: [[1, 60]], minHeartRate: 50 } },
  })
  assert.deepEqual(
    rows.map(r => r.day),
    ['2026-12-09', '2026-12-10'],
  )
  const raw = rows[0].raw as Record<string, unknown>
  assert.equal(JSON.stringify(raw.heartRate).includes('heartRateValues'), false)
})

test('recentDays lists the last days oldest first and includes today', () => {
  assert.deepEqual(recentDays(3, new Date('2026-12-10T05:00:00Z')), ['2026-12-08', '2026-12-09', '2026-12-10'])
})

test('body battery gives the day high, low, charged and drained', () => {
  const rows = mapDaily('u', {
    bodyBattery: [
      {
        date: '2026-12-09',
        charged: 62,
        drained: 48,
        bodyBatteryValueDescriptorDTOList: [
          { bodyBatteryValueDescriptorIndex: 0, bodyBatteryValueDescriptorKey: 'timestamp' },
          { bodyBatteryValueDescriptorIndex: 1, bodyBatteryValueDescriptorKey: 'bodyBatteryStatus' },
          { bodyBatteryValueDescriptorIndex: 2, bodyBatteryValueDescriptorKey: 'bodyBatteryLevel' },
        ],
        bodyBatteryValuesArray: [
          [1, 'MEASURED', 35],
          [2, 'MEASURED', 88],
          [3, 'MEASURED', 54],
          [4, 'MEASURED', null],
        ],
      },
      { date: '2026-12-10', charged: null, drained: null, bodyBatteryValuesArray: [] },
    ],
  })
  assert.equal(rows[0].body_battery_high, 88)
  assert.equal(rows[0].body_battery_low, 35)
  // The last real reading is the one the watch shows now; a trailing empty reading does not replace it.
  assert.equal(rows[0].body_battery_latest, 54)
  assert.equal(rows[1].body_battery_latest, null)
  assert.equal(rows[0].body_battery_charged, 62)
  assert.equal(rows[1].body_battery_high, null)
})
