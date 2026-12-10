'use client'

import { useEffect, useState } from 'react'
import SportScene from '@/features/landing/components/SportScene'
import { SPORTS, sportExamples, type Sport } from '@/features/landing/content'
import { usePrefersReducedMotion } from '@/features/landing/hooks'

const ROTATE_MS = 4200

/** Left side of the auth pages: the landing's sport scenes, cycling through every sport. */
export default function AuthShowcase() {
  const [sport, setSport] = useState<Sport>('run')
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setInterval(() => {
      setSport(current => SPORTS[(SPORTS.indexOf(current) + 1) % SPORTS.length])
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  return (
    <section
      aria-label="Ilustrasi olahraga yang didukung Ritme"
      className="hidden flex-col justify-center rounded-[32px] border border-white bg-snow bg-[radial-gradient(#d3d8cf_1.2px,transparent_1.2px)] bg-size-[20px_20px] shadow-[0_24px_70px_#1217140f] px-[clamp(28px,4vw,64px)] py-12 lg:flex"
    >
      <span className="font-mono text-[11px] tracking-[1px] text-muted">BERAGAM OLAHRAGA. SATU RITME.</span>
      <p
        key={sport}
        className="mt-4 animate-fade-swap font-heading text-[clamp(32px,3.2vw,52px)] leading-[1.02] font-extrabold tracking-[-0.05em]"
      >
        {sportExamples[sport].tagline}
      </p>

      <div className="mt-2 w-full max-w-[640px] self-center">
        <SportScene sport={sport} paused={reducedMotion} />
      </div>

      <div role="group" aria-label="Pilih contoh olahraga" className="mt-2 flex flex-wrap gap-2">
        {SPORTS.map(key => (
          <button
            key={key}
            type="button"
            aria-pressed={key === sport}
            onClick={() => setSport(key)}
            className="rounded-full border border-line px-3.5 py-1.5 text-[12px] font-medium text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {sportExamples[key].name}
          </button>
        ))}
      </div>
    </section>
  )
}
