'use client'

import { useEffect, useRef, useState } from 'react'
import { statement } from '../content'

const WORDS = statement.split(' ')

/** A large sentence whose words darken as it scrolls through the viewport. */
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
      aria-label="Tentang Ritme"
      className="mx-auto max-w-[1680px] px-[clamp(22px,4.2vw,76px)] py-[clamp(90px,11vw,170px)]"
    >
      <span className="text-[13px] text-muted">Tentang Ritme</span>
      <p
        ref={ref}
        className="mt-6 max-w-[1250px] font-heading text-[clamp(32px,4.4vw,68px)] leading-[1.12] font-semibold tracking-[-0.045em]"
      >
        {WORDS.map((word, index) => (
          <span key={index} className={`transition-colors duration-300 ${index < lit ? 'text-ink' : 'text-ink/20'}`}>
            {word}{' '}
          </span>
        ))}
      </p>
    </section>
  )
}
