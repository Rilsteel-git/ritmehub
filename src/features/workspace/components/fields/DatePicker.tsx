'use client'

import { useRef, useState } from 'react'
import { Chevron, panelClass, triggerClass, usePopover } from './use-popover'

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`

function parse(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [y, m, d] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])]
  const date = new Date(Date.UTC(y, m, d))
  return date.getUTCMonth() === m && date.getUTCDate() === d ? { y, m, d } : null
}
const label = (value: string) => {
  const p = parse(value)
  return p ? `${p.d} ${MONTHS[p.m]} ${p.y}` : ''
}
const today = () => {
  const now = new Date(Date.now() + 7 * 3_600_000) // calendar day in UTC+7
  return iso(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

/** Calendar popover (weeks start Monday). Submits `YYYY-MM-DD` through a hidden input; empty when cleared. */
export default function DatePicker({
  id,
  name,
  defaultValue = '',
  placeholder = 'Pilih tanggal',
  clearable = false,
  className = '',
}: {
  id: string
  name: string
  defaultValue?: string
  placeholder?: string
  /** Shows a Hapus button, for optional dates. */
  clearable?: boolean
  className?: string
}) {
  const [value, setValue] = useState(defaultValue)
  const start = parse(value) ?? parse(today())!
  const [view, setView] = useState({ y: start.y, m: start.m })
  const { open, setOpen, root } = usePopover()
  const hidden = useRef<HTMLInputElement>(null)

  const set = (next: string) => {
    setValue(next)
    if (hidden.current) hidden.current.value = next
    setOpen(false)
    root.current?.querySelector<HTMLElement>('[data-trigger]')?.focus()
  }
  const shift = (by: number) =>
    setView(v => {
      const index = v.y * 12 + v.m + by
      return { y: Math.floor(index / 12), m: index % 12 }
    })

  const first = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7
  const length = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate()
  const cells = [...Array<null>(first).fill(null), ...Array.from({ length }, (_, i) => i + 1)]
  const now = today()

  return (
    <div ref={root} className={`relative ${className}`}>
      <input ref={hidden} type="hidden" name={name} value={value} readOnly />
      <button
        type="button"
        id={id}
        data-trigger
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            const p = parse(value) ?? parse(now)!
            setView({ y: p.y, m: p.m })
          }
          setOpen(!open)
        }}
        className={triggerClass}
      >
        <span className={`truncate ${value ? '' : 'text-ws-text-muted'}`}>{label(value) || placeholder}</span>
        <svg
          viewBox="0 0 24 24"
          className="size-4 shrink-0 text-ws-text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3ZM16 3v4M8 3v4M3 11h18" />
        </svg>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Pilih tanggal"
          className={`${panelClass} w-[296px] max-w-[calc(100vw-2rem)] p-3`}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shift(-1)}
              aria-label="Bulan sebelumnya"
              className="grid size-9 place-items-center rounded-lg hover:bg-ws-surface-subtle"
            >
              <Chevron open={false} />
              <span className="sr-only">Sebelumnya</span>
            </button>
            <strong className="text-[14px]" aria-live="polite">
              {MONTHS[view.m]} {view.y}
            </strong>
            <button
              type="button"
              onClick={() => shift(1)}
              aria-label="Bulan berikutnya"
              className="grid size-9 place-items-center rounded-lg hover:bg-ws-surface-subtle"
            >
              <span className="rotate-180">
                <Chevron open={false} />
              </span>
            </button>
          </div>
          <div className="grid grid-cols-7 text-center font-mono text-[11px] text-ws-text-muted">
            {WEEKDAYS.map(d => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5 text-center text-[13px]">
            {cells.map((day, i) =>
              day === null ? (
                <span key={`b${i}`} />
              ) : (
                <button
                  key={day}
                  type="button"
                  onClick={() => set(iso(view.y, view.m, day))}
                  aria-pressed={iso(view.y, view.m, day) === value}
                  className={`h-9 rounded-lg ${
                    iso(view.y, view.m, day) === value
                      ? 'bg-ws-primary font-bold text-ws-primary-text'
                      : iso(view.y, view.m, day) === now
                        ? 'border border-ws-green font-semibold hover:bg-ws-surface-subtle'
                        : 'hover:bg-ws-surface-subtle'
                  }`}
                >
                  {day}
                </button>
              ),
            )}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-ws-border pt-2 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => set(now)}
              className="rounded-lg px-2 py-1.5 text-ws-green hover:bg-ws-surface-subtle"
            >
              Hari ini
            </button>
            {clearable && (
              <button
                type="button"
                onClick={() => set('')}
                className="rounded-lg px-2 py-1.5 text-ws-text-muted hover:bg-ws-surface-subtle"
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
