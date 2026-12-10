'use client'

import { useEffect, useRef, useState } from 'react'
import { pillars, statement } from '../content'
import Reveal from './Reveal'

const WORDS = statement.split(' ')

/** "Tentang Ritme": a sentence whose words darken while scrolling, followed by three supporting points. */
export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const [progress, setProgress] = useState(1)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      const viewport = window.innerHeight
      const value = (viewport * 0.85 - rect.top) / (rect.height + viewport * 0.35)
      setProgress(Math.min(1, Math.max(0, value)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const lit = Math.round(progress * WORDS.length)

  return (
    <section
      aria-labelledby="tentang-title"
      className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(72px,8vw,120px)]"
    >
      <span id="tentang-title" className="font-mono text-[11px] tracking-[1px] text-muted">
        TENTANG RITME
      </span>
      <p
        ref={ref}
        className="mt-5 max-w-[1150px] font-heading text-[clamp(28px,3.2vw,50px)] leading-[1.16] font-semibold tracking-[-0.04em]"
      >
        {WORDS.map((word, index) => (
          <span key={index} className={`transition-colors duration-300 ${index < lit ? 'text-ink' : 'text-ink/20'}`}>
            {word}{' '}
          </span>
        ))}
      </p>

      <div className="mt-14 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
        {pillars.map((pillar, index) => (
          <Reveal key={pillar.title} delay={index * 90} className="flex gap-4">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-orange" aria-hidden="true" />
            <div>
              <h3 className="font-heading text-[19px] font-bold tracking-[-0.02em]">{pillar.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{pillar.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
