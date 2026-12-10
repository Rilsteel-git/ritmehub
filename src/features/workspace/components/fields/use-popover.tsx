'use client'

import { useEffect, useRef, useState } from 'react'

/** Open/close state for a popover: closes on outside press and on Escape (focus returns to the trigger). */
export function usePopover() {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      root.current?.querySelector<HTMLElement>('[data-trigger]')?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return { open, setOpen, root }
}

export const triggerClass =
  'flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-ws-border bg-ws-surface px-3.5 text-left text-[14px] text-ws-text outline-none transition-colors hover:border-ws-green focus-visible:border-ws-green focus-visible:ring-2 focus-visible:ring-ws-focus/30 aria-expanded:border-ws-green disabled:bg-ws-surface-subtle disabled:text-ws-text-muted'

export const panelClass =
  'absolute left-0 top-[calc(100%+6px)] z-30 rounded-2xl border border-ws-border bg-ws-surface p-2 shadow-floating'

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`size-4 shrink-0 text-ws-text-muted transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
