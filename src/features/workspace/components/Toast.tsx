'use client'

import { useEffect, useState } from 'react'

/**
 * Short confirmation shown after a redirect (the page passes `show` from a `?saved=1`-style param). It hides itself
 * after a few seconds and removes the param from the address so a refresh does not show it again.
 */
export default function Toast({ show, param, children }: { show: boolean; param: string; children: string }) {
  const [visible, setVisible] = useState(show)

  useEffect(() => {
    if (!show) return
    const url = new URL(window.location.href)
    if (url.searchParams.has(param)) {
      url.searchParams.delete(param)
      window.history.replaceState(window.history.state, '', url)
    }
    const timer = setTimeout(() => setVisible(false), 4000)
    return () => clearTimeout(timer)
  }, [show, param])

  if (!visible) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div
        role="status"
        className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-ws-border bg-ws-primary px-4 py-3 text-[14px] font-semibold text-ws-primary-text shadow-floating"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5 shrink-0 text-ws-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12 4 4L19 6" />
        </svg>
        {children}
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Tutup"
          className="ml-1 grid size-6 place-items-center rounded-md text-white/70 hover:bg-white/10"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  )
}
