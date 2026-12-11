'use client'

import { useEffect } from 'react'

const CHECK_EVERY_MS = 30 * 60_000

/** True while the person is typing, so an automatic reload would not throw their input away. */
const isTyping = () => {
  const el = document.activeElement
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
}

/**
 * Registers the service worker and keeps the installed app current. A new deploy changes /sw.js; the browser installs it,
 * it takes over at once, and this reloads the page onto the new build, immediately when nothing is being typed and
 * otherwise as soon as the app is left and reopened. Production only: in development a cache would only get in the way.
 */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return

    let hadController = Boolean(navigator.serviceWorker.controller)
    let reloadWhenHidden = false
    const reload = () => window.location.reload()

    const onControllerChange = () => {
      // The first worker claiming a fresh install is not an update.
      if (!hadController) {
        hadController = true
        return
      }
      if (isTyping()) reloadWhenHidden = true
      else reload()
    }
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)

    let registration: ServiceWorkerRegistration | undefined
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then(reg => {
        registration = reg
      })
      .catch(() => {})

    const check = () => void registration?.update().catch(() => {})
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (reloadWhenHidden) reload()
      } else check()
    }
    document.addEventListener('visibilitychange', onVisibility)
    const timer = window.setInterval(check, CHECK_EVERY_MS)

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearInterval(timer)
    }
  }, [])

  return null
}
