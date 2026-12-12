// Tests for the readiness estimate and the session adjustment. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  estimateEffort,
  loadByDay,
  weeklyLoad,
  adjustSession,
  bandOf,
  readinessScore,
  type DailyInput,
  type ReadinessScore,
} from '../src/features/workspace/readiness.ts'
import type { PlannedSession } from '../src/features/workspace/training-plan.ts'

const TODAY = '2026-12-10'
const iso = (back: number) => new Date(Date.parse(`${TODAY}T00:00:00Z`) - back * 86_400_000).toISOString().slice(0, 10)
const row = (back: number, sleepH: number | null, hrv: number | null, rhr: number | null, bb?: number): DailyInput => ({
  day: iso(back),
  sleep_seconds: sleepH === null ? null : sleepH * 3600,
  hrv_last_night: hrv,
  resting_hr: rhr,
  body_battery_high: bb ?? null,
})
const history = Array.from({ length: 10 }, (_, i) => row(i + 1, 7.5, 60, 55, 80))
const run = (back: number, minutes: number) => ({
  started_at: `${iso(back)}T06:00:00+07:00`,
  duration_s: minutes * 60,
})

test('a rested day with a steady load scores high', () => {
  const load = Array.from({ length: 12 }, (_, i) => run(i * 2 + 1, 40))
  const r = readinessScore([row(0, 8, 62, 54, 90), ...history], load, TODAY)
  assert.ok(r.score !== null && r.score >= 85, `score ${r.score}`)
  assert.equal(r.score !== null && r.band, 'siap')
})

test('poor sleep, low HRV and a high resting heart rate score low', () => {
  const r = readinessScore([row(0, 4.5, 42, 63, 30), ...history], [], TODAY)
  assert.ok(r.score !== null && r.score < 35, `score ${r.score}`)
})

test('a sudden jump in load lowers the score', () => {
  const steady = Array.from({ length: 4 }, (_, i) => run(10 + i * 4, 40))
  const spike = [...steady, run(1, 90), run(2, 90), run(4, 90), run(6, 90)]
  const calm = readinessScore([row(0, 8, 60, 55, 80), ...history], steady, TODAY)
  const loaded = readinessScore([row(0, 8, 60, 55, 80), ...history], spike, TODAY)
  assert.ok(calm.score !== null && loaded.score !== null && loaded.score < calm.score)
})

test('missing or old data gives no score instead of a guess', () => {
  assert.deepEqual(readinessScore([], [], TODAY), { score: null, reason: 'no-recent-data' })
  assert.deepEqual(readinessScore([row(5, 8, 60, 55)], [], TODAY), { score: null, reason: 'no-recent-data' })
  assert.deepEqual(readinessScore([row(0, null, null, null)], [], TODAY), { score: null, reason: 'too-little-data' })
})

test('with few nights only sleep and Body Battery count and the estimate is marked limited', () => {
  const r = readinessScore([row(0, 7, 60, 55, 70)], [], TODAY)
  assert.ok(r.score !== null && r.limited)
  assert.equal(r.score !== null && r.components.map(c => c.key).join(), 'sleep,battery')
})

test('yesterday\'s night still shows, labelled with its date, but a day without a night of its own never reads "siap"', () => {
  const todayRow = row(0, null, null, null, 75)
  const r = readinessScore([todayRow, row(1, 8, 62, 52, 90), ...history.slice(1)], [], TODAY)
  assert.ok(r.score !== null && r.limited)
  if (r.score === null) return
  const sleep = r.components.find(c => c.key === 'sleep')
  assert.ok(sleep, 'sleep row is kept')
  assert.match(sleep.detail, /malam tadi belum tercatat/)
  assert.ok(r.score <= 69 && r.band !== 'siap', `score ${r.score}`)
  assert.match(r.conflicts.join(' '), /Tidur malam ini belum tercatat/)
})

test('before today has synced at all, the missing night is reported as missing data', () => {
  const r = readinessScore([row(1, 8, 62, 52, 90), ...history.slice(1)], [], TODAY)
  assert.ok(r.score !== null && r.score <= 69)
  assert.match(r.score !== null ? r.conflicts.join(' ') : '', /Data hari ini belum masuk/)
})

test('Body Battery is the newest reading, not the day high, and old rows are labelled', () => {
  const drained = { ...row(0, 7, 60, 55, 24), body_battery_latest: 7 }
  const r = readinessScore([drained, ...history], [], TODAY)
  const battery = r.score !== null ? r.components.find(c => c.key === 'battery')! : null
  assert.ok(battery)
  assert.equal(battery.value, 7)
  assert.match(battery.detail, /saat ini 7 · puncak hari ini 24/)
  const old = readinessScore([row(0, 7, 60, 55, 24), ...history], [], TODAY)
  const oldBattery = old.score !== null ? old.components.find(c => c.key === 'battery')! : null
  assert.equal(oldBattery?.value, 24)
  assert.match(oldBattery?.detail ?? '', /belum tersinkron/)
})

test('stress and load are shown on Garmin 0 to 100 scales with their band words', () => {
  const load = Array.from({ length: 12 }, (_, i) => run(i * 2 + 1, 40))
  const r = readinessScore([{ ...row(0, 8, 60, 55, 80), stress_level: 36 }, ...history], load, TODAY)
  assert.ok(r.score !== null)
  if (r.score === null) return
  const stress = r.components.find(c => c.key === 'stress')!
  assert.equal(stress.value, 36)
  assert.match(stress.detail, /rendah · rata-rata 36 dari 100/)
  const loadPart = r.components.find(c => c.key === 'load')!
  assert.ok(loadPart.value >= 0 && loadPart.value <= 100)
  assert.match(loadPart.detail, /^(ringan|biasa|agak berat|berat) · /)
})

const session = (kind: PlannedSession['kind'], km: number): PlannedSession => ({
  day: 2,
  date: TODAY,
  kind,
  km,
  pace: null,
})
const at = (score: number): ReadinessScore => ({
  score,
  band: bandOf(score),
  components: [],
  gaps: [],
  limited: false,
  conflicts: [],
})

test('the session follows the readiness band', () => {
  assert.equal(adjustSession(session('easy', 6), at(80), false).changed, false)
  assert.equal(adjustSession(session('easy', 6), at(60), false).km, 5)
  const tempo = adjustSession(session('quality', 8), at(40), false)
  assert.equal(tempo.kind, 'easy')
  assert.equal(tempo.km, 5.5)
  const rest = adjustSession(session('long', 12), at(20), false)
  assert.deepEqual([rest.kind, rest.km], ['rest', 0])
})

test('a very low score always suggests rest, with a note when the data is thin', () => {
  const limited: ReadinessScore = { ...at(20), limited: true } as ReadinessScore
  const a = adjustSession(session('long', 12), limited, false)
  assert.deepEqual([a.kind, a.km], ['rest', 0])
  assert.match(a.note ?? '', /masih sedikit/)
})

test('fever or sickness means rest whatever the numbers say, and the race is left to the owner', () => {
  for (const symptom of ['demam', 'sakit'] as const) {
    const a = adjustSession(session('quality', 8), at(95), false, symptom)
    assert.deepEqual([a.kind, a.km, a.changed], ['rest', 0, true])
  }
  const noScore = adjustSession(session('easy', 6), { score: null, reason: 'no-recent-data' }, false, 'sakit')
  assert.equal(noScore.kind, 'rest')
  const race = adjustSession(session('race', 21), at(95), false, 'demam')
  assert.equal(race.km, 21)
  assert.match(race.note ?? '', /jangan berlari/)
  assert.equal(adjustSession(session('easy', 6), at(10), true, 'sakit').changed, false)
})

test('feeling weak caps the day at "rendah"; with a low score on top it is a rest day', () => {
  for (const score of [95, 80, 60]) {
    const a = adjustSession(session('easy', 6), at(score), false, 'lemas')
    assert.equal(a.km, 4, `score ${score}`)
    assert.match(a.note ?? '', /jalan santai/)
  }
  assert.equal(adjustSession(session('easy', 6), { score: null, reason: 'no-recent-data' }, false, 'lemas').km, 4)
  assert.equal(adjustSession(session('quality', 8), at(90), false, 'lemas').kind, 'easy')
  for (const score of [45, 20]) {
    const a = adjustSession(session('easy', 6), at(score), false, 'lemas')
    assert.deepEqual([a.kind, a.km], ['rest', 0], `score ${score}`)
  }
  assert.equal(adjustSession(session('easy', 6), at(90), false, 'sehat').changed, false)
})

test('the race, a finished run and a missing estimate are never adjusted', () => {
  assert.equal(adjustSession(session('race', 21), at(20), false).km, 21)
  assert.equal(adjustSession(session('easy', 6), at(20), true).changed, false)
  assert.equal(adjustSession(session('easy', 6), { score: null, reason: 'no-recent-data' }, false).changed, false)
})

test('only consecutive nights are averaged and the sleep is labelled as last night', () => {
  // Today has the night; the two before it count; a long gap sits before them. The old nights must not drag the average.
  const rows = [row(0, 8, 60, 55, 75), row(1, 8, 60, 55, 80), row(6, 4, 60, 55, 80), row(7, 4, 60, 55, 80)]
  const r = readinessScore([...rows, ...history.slice(3)], [], TODAY)
  assert.ok(r.score !== null)
  const sleep = r.score !== null ? r.components.find(c => c.key === 'sleep')! : null
  assert.ok(sleep && sleep.score >= 99, `sleep ${sleep?.score}`)
  assert.match(sleep?.detail ?? '', /semalam/)
})

test('sleep older than yesterday is not used', () => {
  const rows = [row(0, null, null, null, 75), row(2, 8, 60, 55, 80), ...history.slice(2)].map(r =>
    r.day === iso(2) ? r : { ...r, sleep_seconds: null },
  )
  const r = readinessScore(rows, [], TODAY)
  assert.ok(r.score !== null && !r.components.some(c => c.key === 'sleep'))
})

test('high stress lowers the estimate and low stress does not', () => {
  const calm = readinessScore([{ ...row(0, 8, 60, 55, 80), stress_level: 20 }, ...history], [], TODAY)
  const tense = readinessScore([{ ...row(0, 8, 60, 55, 80), stress_level: 80 }, ...history], [], TODAY)
  assert.ok(calm.score !== null && tense.score !== null && tense.score < calm.score)
})

test('contradicting readings are named and lower the confidence', () => {
  const short = readinessScore([row(0, 4, 60, 55, 90), ...history], [], TODAY)
  assert.ok(short.score !== null && short.limited)
  assert.match(short.score !== null ? short.conflicts.join(' ') : '', /Body Battery tinggi/)

  const tiny = readinessScore([row(0, 2, 60, 55, 30), ...history], [], TODAY)
  assert.match(tiny.score !== null ? tiny.conflicts.join(' ') : '', /kurang dari 3 jam/)

  const jump = readinessScore([row(0, 8, 60, 70, 80), row(1, 8, 60, 55, 80), ...history.slice(1)], [], TODAY)
  assert.match(jump.score !== null ? jump.conflicts.join(' ') : '', /15 bpm/)

  const fine = readinessScore([row(0, 8, 60, 56, 80), ...history], [], TODAY)
  assert.ok(fine.score !== null && fine.conflicts.length === 0)
})

test('session-RPE load: a hard session weighs more than an easy one of the same length', () => {
  const easy = loadByDay([{ started_at: '2026-12-08T00:00:00Z', duration_s: 3600, rpe: 3 }])
  const hard = loadByDay([{ started_at: '2026-12-08T00:00:00Z', duration_s: 3600, rpe: 8 }])
  assert.equal(Math.round(easy.get('2026-12-08')!), 36)
  assert.equal(Math.round(hard.get('2026-12-08')!), 96)
})

test('effort is estimated from aerobic stress when no RPE was typed, and a typed RPE wins', () => {
  assert.equal(estimateEffort({ aerobic_stress: 2.8 }), 6)
  assert.equal(estimateEffort({ aerobic_stress: 3.6 }), 8)
  assert.equal(estimateEffort({ aerobic_stress: 9 }), 10)
  assert.equal(estimateEffort({ rpe: 4, aerobic_stress: 3.6 }), 4)
  assert.equal(estimateEffort({}), null)
  assert.equal(estimateEffort({ aerobic_stress: 0 }), null)
  const load = loadByDay([{ started_at: '2026-12-08T00:00:00Z', duration_s: 3600, aerobic_stress: 3.6 }])
  assert.equal(Math.round(load.get('2026-12-08')!), 96)
})

test('without RPE the load falls back to plain minutes (RPE 5)', () => {
  const none = loadByDay([{ started_at: '2026-12-08T00:00:00Z', duration_s: 3600 }])
  assert.equal(Math.round(none.get('2026-12-08')!), 60)
  const bad = loadByDay([{ started_at: '2026-12-08T00:00:00Z', duration_s: 3600, rpe: 0 }])
  assert.equal(Math.round(bad.get('2026-12-08')!), 60)
})

test('weekly load splits four 7-day blocks ending yesterday and reports RPE coverage', () => {
  const run = (day: string, rpe: number | null) => ({ started_at: `${day}T01:00:00Z`, duration_s: 3000, rpe })
  const result = weeklyLoad([run('2026-12-09', 5), run('2026-12-01', 5), run('2026-11-20', null)], '2026-12-10')
  assert.deepEqual(result.weeks, [0, 50, 50, 50])
  assert.equal(result.total, 3)
  assert.equal(result.rated, 2)
})
