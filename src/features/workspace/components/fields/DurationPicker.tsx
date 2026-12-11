'use client'

import { useEffect, useRef, useState } from 'react'
import { Chevron, panelClass, triggerClass, usePopover } from './use-popover'

const pad = (n: number) => String(n).padStart(2, '0')

function parse(value: string) {
  const match = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/.exec(value)
  return match ? { h: Number(match[1]), m: Number(match[2]), s: Number(match[3]) } : null
}

function Column({
  title,
  count,
  value,
  onPick,
}: {
  title: string
  count: number
  value: number
  onPick: (n: number) => void
}) {
  const list = useRef<HTMLDivElement>(null)
  const selected = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Scroll only the column (not the page) so the chosen value starts in view.
    const box = list.current
    const item = selected.current
    if (box && item) box.scrollTop = item.offsetTop - box.clientHeight / 2 + item.offsetHeight / 2
  }, [])
  return (
    <div className="min-w-0 flex-1">
      <p className="pb-1 text-center font-mono text-[11px] text-ws-text-muted">{title}</p>
      <div
        ref={list}
        role="listbox"
        aria-label={title}
        className="h-44 overflow-y-auto rounded-xl bg-ws-surface-subtle/60 p-1"
      >
        {Array.from({ length: count }, (_, n) => (
          <button
            key={n}
            ref={n === value ? selected : undefined}
            type="button"
            role="option"
            aria-selected={n === value}
            onClick={() => onPick(n)}
            className={`block h-9 w-full rounded-lg text-center font-mono text-[14px] ${
              n === value ? 'bg-ws-primary font-bold text-ws-primary-text' : 'hover:bg-ws-surface'
            }`}
          >
            {pad(n)}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Hours / minutes / seconds picker for a finish time. Submits `HH:MM:SS` through a hidden input; empty when cleared. */
export default function DurationPicker({
  id,
  name,
  defaultValue = '',
  placeholder = 'Pilih waktu',
  className = '',
}: {
  id: string
  name: string
  defaultValue?: string
  placeholder?: string
  className?: string
}) {
  const initial = parse(defaultValue)
  const [time, setTime] = useState(initial ?? { h: 2, m: 0, s: 0 })
  const [chosen, setChosen] = useState(initial !== null)
  const { open, setOpen, root } = usePopover()
  const text = chosen ? `${pad(time.h)}:${pad(time.m)}:${pad(time.s)}` : ''

  return (
    <div ref={root} className={`relative ${className}`}>
      <input type="hidden" name={name} value={text} readOnly />
      <button
        type="button"
        id={id}
        data-trigger
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={triggerClass}
      >
        <span className={`font-mono ${chosen ? '' : 'font-body text-ws-text-muted'}`}>{text || placeholder}</span>
        <Chevron open={open} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Pilih waktu finish"
          className={`${panelClass} w-[296px] max-w-[calc(100vw-2rem)] p-3`}
        >
          <div className="flex gap-2">
            <Column
              title="JAM"
              count={24}
              value={time.h}
              onPick={h => (setTime(t => ({ ...t, h })), setChosen(true))}
            />
            <Column
              title="MENIT"
              count={60}
              value={time.m}
              onPick={m => (setTime(t => ({ ...t, m })), setChosen(true))}
            />
            <Column
              title="DETIK"
              count={60}
              value={time.s}
              onPick={s => (setTime(t => ({ ...t, s })), setChosen(true))}
            />
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-ws-border pt-2 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => {
                setChosen(false)
                setOpen(false)
              }}
              className="rounded-lg px-2 py-1.5 text-ws-text-muted hover:bg-ws-surface-subtle"
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => {
                setChosen(true)
                setOpen(false)
              }}
              className="rounded-lg bg-ws-primary px-4 py-1.5 text-ws-primary-text"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
