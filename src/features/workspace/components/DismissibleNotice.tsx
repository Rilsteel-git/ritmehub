'use client'

import { useCallback, useSyncExternalStore, type ReactNode } from 'react'
import { NOTICE } from './ui'

const KEY = 'ritme.dismissed'
const listeners = new Set<() => void>()

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

const read = () => parse(window.localStorage.getItem(KEY) ?? '[]')

// useSyncExternalStore needs a stable snapshot, so hand it the raw string and parse afterwards.
const snapshot = () => window.localStorage.getItem(KEY) ?? '[]'
const subscribe = (callback: () => void) => {
  listeners.add(callback)
  window.addEventListener('storage', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', callback)
  }
}

/**
 * A notice with a close button. Closing is remembered in this browser under `id`; give a changing id (for example one
 * that includes the sync time) when the notice should come back for new information.
 */
export default function DismissibleNotice({
  id,
  tone = 'warning',
  children,
}: {
  id: string
  tone?: keyof typeof NOTICE
  children: ReactNode
}) {
  const stored = useSyncExternalStore(subscribe, snapshot, () => '[]')
  const close = useCallback(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify([...read(), id].slice(-50)))
    } catch {
      // Storage can be blocked; the notice then only hides until the next visit.
    }
    listeners.forEach(listener => listener())
  }, [id])
  if (parse(stored).includes(id)) return null
  return (
    <div
      className={`mb-6 flex items-start gap-3 rounded-xl border px-[18px] py-3.5 text-[13px] leading-relaxed ${NOTICE[tone]}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <button
        type="button"
        onClick={close}
        aria-label="Tutup informasi"
        className="-mr-1 grid size-6 shrink-0 place-items-center rounded-md text-[18px] leading-none hover:bg-black/5"
      >
        ×
      </button>
    </div>
  )
}
