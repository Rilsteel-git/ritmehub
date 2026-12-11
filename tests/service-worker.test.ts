import assert from 'node:assert/strict'
import { test } from 'node:test'
import vm from 'node:vm'
import { GET } from '../src/app/sw.js/route.ts'
import manifest from '../src/app/manifest.ts'

type Handler = (event: Record<string, unknown>) => void

/** Runs the real worker script against small stand-ins for the worker globals and returns what it registered. */
async function boot(network: (url: string) => Promise<Response>) {
  const source = await GET().text()
  const handlers = new Map<string, Handler>()
  const stores = new Map<string, Map<string, Response>>()
  const calls = { skipWaiting: 0, claim: 0 }
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map())
    const store = stores.get(name)!
    return {
      add: async (url: string) => void store.set(new URL(url, 'https://app.test').href, await network(url)),
      match: async (req: Request | string) =>
        store.get(typeof req === 'string' ? new URL(req, 'https://app.test').href : req.url),
      put: async (req: Request, res: Response) => void store.set(req.url, res),
    }
  }
  const self = {
    location: { origin: 'https://app.test' },
    addEventListener: (type: string, fn: Handler) => handlers.set(type, fn),
    skipWaiting: () => void calls.skipWaiting++,
    clients: { claim: async () => void calls.claim++ },
  }
  const caches = {
    open,
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (req: string) => {
      for (const store of stores.values()) {
        const hit = store.get(new URL(req, 'https://app.test').href)
        if (hit) return hit
      }
      return undefined
    },
  }
  vm.runInNewContext(source, { self, caches, fetch: (r: Request) => network(r.url), URL, Response, Promise, JSON })
  const run = async (type: string, event: Record<string, unknown> = {}) => {
    const waits: Promise<unknown>[] = []
    handlers.get(type)!({ ...event, waitUntil: (p: Promise<unknown>) => waits.push(p) })
    await Promise.all(waits)
  }
  const fetchEvent = (url: string, init: { method?: string; mode?: string } = {}) => {
    let answer: Promise<Response> | undefined
    handlers.get('fetch')!({
      request: { url, method: init.method ?? 'GET', mode: init.mode ?? 'no-cors' },
      respondWith: (p: Promise<Response>) => (answer = p),
    })
    return answer
  }
  return { stores, calls, run, fetchEvent }
}

test('install takes over at once and keeps the offline page; activate drops older versions', async () => {
  const sw = await boot(async () => new Response('offline page'))
  sw.stores.set('ritme-static-old', new Map())
  sw.stores.set('unrelated', new Map())
  await sw.run('install')
  assert.equal(sw.calls.skipWaiting, 1)
  assert.ok([...sw.stores.keys()].some(k => k.startsWith('ritme-static-') && k !== 'ritme-static-old'))
  await sw.run('activate')
  assert.equal(sw.calls.claim, 1)
  assert.ok(!sw.stores.has('ritme-static-old'))
  assert.ok(sw.stores.has('unrelated'))
})

test('pages come from the network, and only a failed page load falls back to /offline', async () => {
  let online = true
  const sw = await boot(async url => {
    if (url.endsWith('/offline')) return new Response('offline page')
    if (!online) throw new Error('network down')
    return new Response('live page')
  })
  await sw.run('install')
  assert.equal(await (await sw.fetchEvent('https://app.test/workspace', { mode: 'navigate' }))!.text(), 'live page')
  online = false
  assert.equal(await (await sw.fetchEvent('https://app.test/workspace', { mode: 'navigate' }))!.text(), 'offline page')
})

test('private data is never touched: data requests, writes and other origins are left to the browser', async () => {
  const sw = await boot(async () => new Response('x'))
  await sw.run('install')
  assert.equal(sw.fetchEvent('https://app.test/api/activities'), undefined)
  assert.equal(sw.fetchEvent('https://app.test/workspace?_rsc=abc'), undefined)
  assert.equal(sw.fetchEvent('https://app.test/workspace', { method: 'POST', mode: 'navigate' }), undefined)
  assert.equal(sw.fetchEvent('https://other.test/_next/static/a.js'), undefined)
})

test('build-hashed static files are cached after the first fetch', async () => {
  let hits = 0
  const sw = await boot(async () => (hits++, new Response('js')))
  await sw.run('install')
  const before = hits
  await sw.fetchEvent('https://app.test/_next/static/chunk.js')
  await sw.fetchEvent('https://app.test/_next/static/chunk.js')
  assert.equal(hits - before, 1)
})

test('the manifest makes the app installable and opens on the workspace', () => {
  const m = manifest()
  assert.equal(m.display, 'standalone')
  assert.equal(m.start_url, '/workspace')
  const sizes = (m.icons ?? []).map(i => `${i.sizes}:${i.purpose}`)
  assert.ok(sizes.includes('192x192:any') && sizes.includes('512x512:any') && sizes.includes('512x512:maskable'))
})
