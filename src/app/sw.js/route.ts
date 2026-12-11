/**
 * The service worker, served as a route so it can carry the build it belongs to. Every deploy changes VERSION, which makes
 * the file differ byte for byte, which is what makes the browser install the new worker: that is the auto-update.
 *
 * It caches only build-hashed static files and the icons. Pages, data and server actions are never cached, because they
 * hold the owner's health data and must always come from the server. When a page cannot load, /offline is shown instead.
 */
export const dynamic = 'force-static'

const VERSION = (process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.NEXT_PUBLIC_BUILD_ID ?? 'dev').slice(0, 12)

const SCRIPT = `const VERSION = ${JSON.stringify(VERSION)}
const CACHE = 'ritme-static-' + VERSION
const OFFLINE = '/offline'

self.addEventListener('install', event => {
  // Take over right away instead of waiting for every tab to close.
  self.skipWaiting()
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(OFFLINE)))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter(key => key.startsWith('ritme-static-') && key !== CACHE).map(key => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

const isStatic = url => url.pathname.startsWith('/_next/static/') || url.pathname === '/pwa-icon'

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Always the network; only a failed load falls back to the offline page.
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE).then(hit => hit || Response.error())))
    return
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.open(CACHE).then(async cache => {
        const hit = await cache.match(request)
        if (hit) return hit
        const response = await fetch(request)
        if (response.ok) cache.put(request, response.clone())
        return response
      }),
    )
  }
})
`

export function GET() {
  return new Response(SCRIPT, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  })
}
