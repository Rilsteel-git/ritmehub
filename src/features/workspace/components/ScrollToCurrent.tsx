'use client'

import { useEffect, useRef } from 'react'

/**
 * Sits inside a horizontally scrolling list and, once on mount, scrolls the list so the item marked
 * `aria-current="date"` is at the left edge. Only the list moves; the page does not scroll.
 */
export default function ScrollToCurrent() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const list = marker.current?.parentElement
    const current = list?.querySelector<HTMLElement>('[aria-current="date"]')
    if (list && current) list.scrollLeft = current.offsetLeft - list.offsetLeft
  }, [])
  return <span ref={marker} hidden />
}
