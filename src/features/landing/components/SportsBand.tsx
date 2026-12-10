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
      className="relative overflow-hidden bg-orange text-ink"
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={() => setHolding(false)}
    >
      <div className="mx-auto grid max-w-[1680px] gap-12 px-[clamp(22px,4.2vw,76px)] py-[clamp(72px,8vw,120px)] lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <span className="inline-block rounded-full bg-ink px-3 py-1 text-[12px] font-medium text-white">
              Untuk banyak cara bergerak
            </span>
            <h2
              id="olahraga-title"
              className="mt-6 font-heading text-[clamp(34px,3.8vw,58px)] leading-[1] font-bold tracking-[-0.05em]"
            >
              Satu ritme,
              <br />
              banyak olahraga.
            </h2>
          </div>
          <div key={active} className="max-w-[380px] animate-fade-swap" aria-live="polite">
            <p className="font-heading text-[18px] font-bold">{sportExamples[active].tagline}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{sportExamples[active].bandCopy}</p>
          </div>
        </div>

        <ul className="flex flex-col justify-center" aria-label="Olahraga yang didukung">
          {SPORTS.map(key => (
            <li key={key}>
              <button
                type="button"
                aria-pressed={key === active}
                onClick={() => setActive(key)}
                className="group flex w-full items-center gap-4 text-left font-heading py-0.5 text-[clamp(38px,5.6vw,88px)] leading-[1.12] font-semibold tracking-[-0.05em] text-ink/30 transition-colors duration-500 aria-pressed:text-ink hover:text-ink/60"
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
