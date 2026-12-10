'use client'

import { useEffect, useState } from 'react'
import { SPORTS, sportExamples, type Sport } from '../content'
import { usePrefersReducedMotion } from '../hooks'

const ROTATE_MS = 2600

/** Gradient band listing every sport; the active one cycles until the user picks one. */
export default function SportsBand() {
  const [active, setActive] = useState<Sport>('run')
  const [holding, setHolding] = useState(false)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (holding || reducedMotion) return
    const timer = window.setInterval(() => {
      setActive(current => SPORTS[(SPORTS.indexOf(current) + 1) % SPORTS.length])
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [holding, reducedMotion])

  return (
    <section
      id="olahraga"
      aria-labelledby="olahraga-title"
      className="relative overflow-hidden bg-[radial-gradient(120%_140%_at_10%_10%,#ffb35c_0%,#fc602f_45%,#f4466f_100%)] text-ink"
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={() => setHolding(false)}
    >
      <div className="mx-auto grid max-w-[1680px] gap-12 px-[clamp(22px,4.2vw,76px)] py-[clamp(80px,10vw,150px)] lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <span className="inline-block rounded-full bg-white/35 px-3 py-1 text-[12px] font-medium backdrop-blur">
              Untuk banyak cara bergerak
            </span>
            <h2
              id="olahraga-title"
              className="mt-6 font-heading text-[clamp(40px,5vw,76px)] leading-[0.98] font-bold tracking-[-0.05em]"
            >
              Satu ritme,
              <br />
              banyak olahraga.
            </h2>
          </div>
          <div key={active} className="max-w-[380px] animate-fade-swap" aria-live="polite">
            <p className="font-heading text-[18px] font-bold">{sportExamples[active].tagline}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{sportExamples[active].bandCopy}</p>
            <p className="mt-5 font-mono text-[11px] tracking-[1px] text-ink/70">{'//'}</p>
          </div>
        </div>

        <ul className="flex flex-col justify-center" aria-label="Olahraga yang didukung">
          {SPORTS.map(key => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={key === active}
                onClick={() => setActive(key)}
                className="group flex w-full items-center gap-4 text-left font-heading text-[clamp(48px,7.2vw,112px)] leading-[1.02] font-semibold tracking-[-0.05em] text-ink/25 transition-colors duration-500 aria-pressed:text-ink hover:text-ink/60"
              >
                {sportExamples[key].name}
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-full bg-ink opacity-0 transition-opacity group-aria-pressed:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
