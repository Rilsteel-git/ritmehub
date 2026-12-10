'use client'

import { useState } from 'react'
import { SPORTS, sportExamples, type Sport } from '../content'
import { usePrefersReducedMotion } from '../hooks'
import SportScene from './SportScene'

export default function Hero() {
  const [sport, setSport] = useState<Sport>('run')
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const paused = pausedByUser ?? reducedMotion
  const example = sportExamples[sport]

  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] pt-28 pb-12 sm:pt-28 sm:pb-16"
    >
      <div className="grid items-start gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
        <p className="animate-rise font-mono text-[11px] leading-relaxed font-medium tracking-[0.5px]">
          BERAGAM OLAHRAGA.
          <br />
          SATU RITME.
        </p>
        <p className="hidden animate-rise text-center text-[14px] leading-relaxed [animation-delay:80ms] md:block">
          Aktivitas, pemulihan, dan tujuanmu.
          <br />
          Lebih mudah dipahami, dalam satu tempat.
        </p>
        <div
          role="group"
          aria-label="Pilih contoh olahraga"
          className="flex animate-rise flex-wrap gap-x-5 gap-y-2 [animation-delay:160ms] md:justify-self-end"
        >
          {SPORTS.map(key => (
            <button
              key={key}
              type="button"
              aria-pressed={key === sport}
              onClick={() => setSport(key)}
              className="group relative inline-flex items-center gap-1.5 pt-1 pb-2 text-[13px] font-medium aria-pressed:font-bold"
            >
              {sportExamples[key].name}
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-orange opacity-0 transition-opacity group-aria-pressed:animate-pulse-dot group-aria-pressed:opacity-100"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-0.5 w-0 bg-orange transition-[width] duration-300 group-hover:w-full group-aria-pressed:w-full"
              />
            </button>
          ))}
        </div>
      </div>

      <h1
        id="hero-title"
        className="mt-8 font-heading text-[clamp(52px,9.2vw,168px)] leading-[0.84] font-extrabold tracking-[-0.075em] sm:mt-12"
      >
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="inline-block animate-rise [animation-delay:120ms]">Temukan</span>{' '}
          <span className="inline-block animate-rise [animation-delay:240ms]">ritmemu.</span>
        </span>
      </h1>

      <div className="mt-4 grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)] lg:gap-6">
        <div className="order-2 flex animate-rise gap-6 [animation-delay:360ms] lg:order-1">
          <span
            aria-hidden="true"
            className="hidden font-mono text-[11px] tracking-[2px] text-muted [writing-mode:vertical-rl] rotate-180 sm:block"
          >
            MOVE. REST. REPEAT.
          </span>
          <div className="max-w-[440px]">
            <h2
              key={sport}
              className="animate-fade-swap font-heading text-[clamp(26px,2.4vw,36px)] leading-[1.1] font-bold tracking-[-0.04em]"
            >
              Pahami tubuhmu.
              <br />
              {example.tagline}
            </h2>
            <div className="my-7 h-0.5 w-[70px] bg-orange" />
            <p className="text-[16px] leading-[1.8] text-ink/85">
              Asisten olahraga pribadi yang mengubah data aktivitas Garmin menjadi evaluasi, panduan pemulihan, dan
              rencana sesuai tujuanmu.
            </p>
            <a
              href="#preview"
              className="group mt-6 inline-flex items-center gap-4 border-b-2 border-ink pb-1 text-[15px] font-semibold"
            >
              Jelajahi demo
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-orange transition-transform group-hover:translate-x-1"
              />
            </a>
            <p className="mt-7 flex items-center gap-3 border-t border-line pt-5 text-[12px] text-muted">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-5 text-orange"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="6" y="6" width="12" height="12" rx="3.5" />
                <path d="M9 6V3h6v3M9 18v3h6v-3M12 9.5V12l1.5 1.5" />
              </svg>
              Dirancang untuk data dari jam Garmin-mu.
            </p>
          </div>
        </div>

        <div className="order-1 min-w-0 animate-rise [animation-delay:200ms] lg:order-2">
          <div className="relative z-10 flex items-center justify-between gap-5 px-3">
            <span key={sport} className="animate-fade-swap font-mono text-[10px] font-medium tracking-[0.8px]">
              {example.name.toUpperCase()} / AKTIVITAS
            </span>
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPausedByUser(!paused)}
              className="flex min-h-8 items-center gap-1.5 p-2 text-[11px] text-muted hover:text-ink"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                {paused ? (
                  <path d="M4 2.5v11l9-5.5Z" fill="currentColor" />
                ) : (
                  <path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" strokeWidth="2" />
                )}
              </svg>
              <span className="hidden sm:inline">{paused ? 'Lanjutkan animasi' : 'Jeda animasi'}</span>
              <span className="sr-only sm:hidden">{paused ? 'Lanjutkan animasi' : 'Jeda animasi'}</span>
            </button>
          </div>
          <SportScene sport={sport} paused={paused} />
          <div className="relative mx-3 mt-3 flex items-center justify-between gap-4 border-t border-line pt-4">
            <span className="font-mono text-[10px] tracking-[0.6px] text-muted">ACTIVITY → INSIGHT → NEXT STEP</span>
            <span key={sport} className="hidden animate-fade-swap text-[12px] text-muted sm:inline">
              {example.caption}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
