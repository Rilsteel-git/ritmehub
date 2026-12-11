'use client'

import { useEffect, useState } from 'react'

const SEEN_KEY = 'ritme-splash-seen'
const SHOW_MS = 1100
const FADE_MS = 350

/** Runs before first paint: skips the splash when this launch of the app has already shown it. */
export const splashGuard = `try{if(sessionStorage.getItem('${SEEN_KEY}'))document.documentElement.dataset.splash='seen'}catch(e){}`

/**
 * Launch screen for the installed app: rounded "r." logo, the Ritme wordmark with an orange dot after it, then
 * "Personal Assistant". It is rendered by the server and shown by CSS only in standalone mode (see app.css), so there is no
 * flash of the page behind it and nothing appears in a normal browser tab. It shows once per launch, then fades out.
 */
export default function SplashScreen() {
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {}
    const fade = window.setTimeout(() => setLeaving(true), SHOW_MS)
    const done = window.setTimeout(() => setGone(true), SHOW_MS + FADE_MS)
    return () => {
      window.clearTimeout(fade)
      window.clearTimeout(done)
    }
  }, [])

  if (gone) return null
  return (
    <div className="pwa-splash" data-leaving={leaving || undefined} aria-hidden="true">
      <div className="grid size-24 place-items-center rounded-[28px] bg-orange font-heading text-[56px] leading-none font-extrabold tracking-[-0.06em] text-ink shadow-[0_18px_40px_-18px_rgba(252,96,47,0.7)]">
        r.
      </div>
      <p className="mt-7 flex items-baseline font-heading text-[34px] leading-none font-extrabold tracking-[-0.045em] text-ink">
        Ritme
        <span className="ml-1 block size-2.5 rounded-full bg-orange" />
      </p>
      <p className="mt-4 font-heading text-[22px] leading-tight font-bold tracking-[-0.02em] text-ink-soft">
        Personal Assistant
      </p>
    </div>
  )
}
