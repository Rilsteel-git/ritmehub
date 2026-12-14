// The recovery-time probe: only read paths, bounded answers, and one failing path never stops the rest.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  boundBody,
  MAX_BODY_CHARS,
  mentionsRecovery,
  PROBE_VERSION,
  probeIsCurrent,
  probePaths,
  runProbe,
} from '../src/features/garmin/probe.ts'

test('probe paths are built from valid dates only', () => {
  const paths = probePaths('2026-12-14', '2026-12-08')
  assert.ok(paths.some(p => p.path === '/metrics-service/metrics/trainingreadiness/2026-12-14'))
  assert.ok(paths.every(p => p.path.startsWith('/')))
  assert.throws(() => probePaths('14-12-2026', '2026-12-08'))
  assert.throws(() => probePaths('2026-12-14', '../etc'))
})

test('large answers are reduced to their keys', () => {
  assert.deepEqual(boundBody({ a: 1 }), { a: 1 })
  const big = { items: 'x'.repeat(MAX_BODY_CHARS + 1), other: 1 }
  assert.deepEqual(boundBody(big), { truncated: true, chars: JSON.stringify(big).length, keys: ['items', 'other'] })
})

test('a failing or refused path is recorded and the others still run', async () => {
  const results = await runProbe(
    async path => {
      if (path.includes('trainingreadiness')) return { status: 200, body: { recoveryTime: 1680 } }
      if (path.includes('trainingstatus/daily')) throw new Error('network')
      return { status: 404, body: null }
    },
    '2026-12-14',
    '2026-12-08',
  )
  assert.equal(results.length, probePaths('2026-12-14', '2026-12-08').length)
  assert.deepEqual(results[0].body, { recoveryTime: 1680 })
  assert.equal(results[1].status, null)
  assert.equal(results[2].status, 404)
  assert.equal(results[2].body, null)
  assert.equal(mentionsRecovery(results[0].body), true)
  assert.equal(mentionsRecovery({ trainingStatus: 7 }), false)
})

test('the Garmin Coach plan path is probed, and an older probe is repeated once', () => {
  assert.ok(probePaths('2026-12-14', '2026-12-08').some(p => p.path === '/trainingplan-service/trainingplan'))
  assert.equal(probeIsCurrent(undefined), false)
  assert.equal(probeIsCurrent({ at: 'x', results: [] }), false)
  assert.equal(probeIsCurrent({ version: PROBE_VERSION - 1 }), false)
  assert.equal(probeIsCurrent({ version: PROBE_VERSION }), true)
})
