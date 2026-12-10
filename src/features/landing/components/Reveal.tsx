'use client'

import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Stagger in milliseconds. */
  delay?: number
  id?: string
}

/**
 * Fades content up when it scrolls into view. Content is visible without JavaScript
 * (state starts "idle"); it is only hidden once the observer is running.
 */
export default function Reveal({ children, as: Tag = 'div', className = '', delay = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<'idle' | 'pending' | 'visible'>('idle')

  useEffect(() => {
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setState('visible')
          observer.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    // Only hide elements still below the fold, so nothing on screen flickers.
    if (node.getBoundingClientRect().top > window.innerHeight) setState('pending')
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal={state}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,translate] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] data-[reveal=pending]:translate-y-6 data-[reveal=pending]:opacity-0 ${className}`}
    >
      {children}
    </Tag>
  )
}
