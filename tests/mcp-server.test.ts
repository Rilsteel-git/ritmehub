// The MCP server returns summaries only, is read only and never leaks raw payloads. Run: npm test.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createRitmeServer, jakartaToday, type Call } from '../mcp/server.ts'

const NOW = new Date('2026-12-10T03:00:00Z')
const iso = (back: number) => new Date(NOW.getTime() - back * 86_400_000).toISOString().slice(0, 10)

const daily = Array.from({ length: 12 }, (_, i) => ({
  day: iso(i),
  steps: 8000,
  sleep_seconds: 7.5 * 3600,
  deep_seconds: 5400,
  light_seconds: 14000,
  rem_seconds: 5000,
  awake_seconds: 600,
  resting_hr: 55,
  stress_level: 30,
  hrv_last_night: 60,
  hrv_status: 'BALANCED',
  body_battery_high: 80,
  body_battery_low: 20,
}))
const goals = [
  {
    title: '10K',
    event_name: 'Uji 10K',
    event_date: '2027-03-14',
    sport: 'running',
    target_finish_s: 3600,
    available_days: 3,
    status: 'active',
  },
]
let checkins: { day: string; status: string }[] = []
const seen: string[] = []
const call: Call = async (fn, args) => {
  seen.push(fn)
  assert.ok(typeof args === 'object')
  return fn === 'mcp_daily' ? daily : fn === 'mcp_goals' ? goals : fn === 'mcp_checkins' ? checkins : []
}

async function connect() {
  const [a, b] = InMemoryTransport.createLinkedPair()
  const server = createRitmeServer(call, () => NOW)
  const client = new Client({ name: 'test', version: '1' })
  await Promise.all([server.connect(a), client.connect(b)])
  return client
}
const parse = (result: unknown) => JSON.parse((result as { content: { text: string }[] }).content[0].text)

test('the date is Jakarta time', () => {
  assert.equal(jakartaToday(new Date('2026-12-09T20:00:00Z')), '2026-12-10')
})

test('four read tools and four write tools are offered, writes marked non-destructive', async () => {
  const { tools } = await (await connect()).listTools()
  assert.deepEqual(tools.map(t => t.name).sort(), [
    'ritme_activities',
    'ritme_import_activities',
    'ritme_plan',
    'ritme_save_checkin',
    'ritme_set_target',
    'ritme_today',
    'ritme_update_target',
    'ritme_wellness',
  ])
  const writing = tools
    .filter(t => t.annotations?.readOnlyHint === false)
    .map(t => t.name)
    .sort()
  assert.deepEqual(writing, [
    'ritme_import_activities',
    'ritme_save_checkin',
    'ritme_set_target',
    'ritme_update_target',
  ])
  assert.ok(tools.every(t => t.annotations?.destructiveHint !== true))
})

test('write tools send validated values to the database functions', async () => {
  const sent: { fn: string; args: Record<string, unknown> }[] = []
  const [a, b] = InMemoryTransport.createLinkedPair()
  const server = createRitmeServer(
    async (fn, args) => {
      sent.push({ fn, args })
      return [{ day: '2026-12-10', status: 'sehat', title: '10K', target_finish_s: 3600 }]
    },
    () => NOW,
  )
  const client = new Client({ name: 'test', version: '1' })
  await Promise.all([server.connect(a), client.connect(b)])
  await client.callTool({ name: 'ritme_save_checkin', arguments: { status: 'sehat' } })
  await client.callTool({
    name: 'ritme_set_target',
    arguments: { goal: '10K', finish: '1:00:00', trainingDaysPerWeek: 3 },
  })
  assert.deepEqual(sent[0], { fn: 'mcp_save_checkin', args: { p_day: '2026-12-10', p_status: 'sehat' } })
  assert.equal(sent[1].args.p_target_finish_s, 3600)
  assert.equal(sent[1].args.p_available_days, 3)
  const bad = await client.callTool({ name: 'ritme_set_target', arguments: { goal: '10K', finish: '0:00:00' } })
  assert.equal(bad.isError, true)
  const worse = await client.callTool({ name: 'ritme_save_checkin', arguments: { status: 'baik' } })
  assert.equal(worse.isError, true)
  assert.equal(sent.length, 2)
})

test('today returns a readiness estimate with its components and the not-Garmin note', async () => {
  const out = parse(await (await connect()).callTool({ name: 'ritme_today', arguments: {} }))
  assert.equal(out.today, '2026-12-10')
  assert.ok(typeof out.readiness.score === 'number')
  assert.ok(out.readiness.components.length >= 3)
  assert.match(out.note, /Bukan skor Training Readiness Garmin/)
})

test('wellness converts seconds to hours and exposes no raw payload', async () => {
  const text = JSON.stringify(
    parse(await (await connect()).callTool({ name: 'ritme_wellness', arguments: { days: 3 } })),
  )
  assert.match(text, /"sleepHours":7.5/)
  assert.doesNotMatch(text, /"raw"|api_key|token/i)
})

test('plan lists the active target and its weeks', async () => {
  const out = parse(await (await connect()).callTool({ name: 'ritme_plan', arguments: { weeks: 2 } }))
  assert.equal(out.target.eventName, 'Uji 10K')
  assert.equal(out.weeks.length, 2)
})

test('invalid arguments are rejected before any lookup', async () => {
  seen.length = 0
  const result = await (await connect()).callTool({ name: 'ritme_wellness', arguments: { days: 500 } })
  assert.equal(result.isError, true)
  assert.equal(seen.length, 0)
})

test('a sickness check-in turns today into rest', async () => {
  checkins = [{ day: '2026-12-10', status: 'sakit' }]
  const out = parse(await (await connect()).callTool({ name: 'ritme_today', arguments: {} }))
  checkins = []
  assert.equal(out.symptomCheckin, 'sakit')
  assert.equal(out.suggestion === null || out.suggestion.kind === 'rest', true)
})

test('import sends snake_case rows and rejects bad batches before any lookup', async () => {
  const sent: Record<string, unknown>[] = []
  const [a, b] = InMemoryTransport.createLinkedPair()
  const server = createRitmeServer(
    async (fn, args) => {
      assert.equal(fn, 'mcp_import_activities')
      sent.push(args)
      return [{ imported: 1, skipped: 0 }]
    },
    () => NOW,
  )
  const client = new Client({ name: 'test', version: '1' })
  await Promise.all([server.connect(a), client.connect(b)])
  const run = { id: '123', sport: 'Run', startedAt: '2026-11-28T00:30:00+07:00', distanceM: 5000, durationS: 1500 }
  const ok = parse(await client.callTool({ name: 'ritme_import_activities', arguments: { activities: [run] } }))
  assert.deepEqual(ok, { received: 1, imported: 1, skipped: 0 })
  const row = (sent[0].p_items as Record<string, unknown>[])[0]
  assert.equal(row.started_at, '2026-11-28T00:30:00+07:00')
  assert.equal(row.distance_m, 5000)
  for (const activities of [
    [],
    [{ ...run, startedAt: 'kemarin' }],
    [{ ...run, distanceM: -1 }],
    [{ ...run, avgHr: 500 }],
  ]) {
    const bad = await client.callTool({ name: 'ritme_import_activities', arguments: { activities } })
    assert.equal(bad.isError, true)
  }
  assert.equal(sent.length, 1)
})
