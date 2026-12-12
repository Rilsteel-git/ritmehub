'use client'

import { useState } from 'react'
import { Icon } from './ui'

/**
 * A small ticket for "the data is incomplete": one line that can be opened for the detail or closed for good until the
 * page is reloaded, instead of a block of warning text that always takes room.
 */
export default function ReadinessNote({ notes, tone = 'light' }: { notes: string[]; tone?: 'light' | 'dark' }) {
  const [open, setOpen] = useState(false)
  const [closed, setClosed] = useState(false)
  if (closed || notes.length === 0) return null
  const short = notes[0].split(/[.(]/)[0].trim()
  const shell =
    tone === 'dark'
      ? 'bg-ws-warning-background text-ws-warning-text'
      : 'border border-[#efdfbd] bg-ws-warning-background text-ws-warning-text'
  return (
    <div className={`rounded-2xl text-[13px] ${shell}`}>
      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <Icon name="info" className="size-4 shrink-0" />
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
        >
          <span className="min-w-0 flex-1 truncate">
            <strong>Data belum lengkap</strong>
            <span className="opacity-80"> · {short}</span>
          </span>
          <Icon name="chevron" className={`size-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => setClosed(true)}
          aria-label="Tutup catatan"
          className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-black/5"
        >
          <Icon name="close" className="size-3.5" />
        </button>
      </div>
      {open && (
        <ul className="grid gap-1.5 px-3.5 pb-3 pl-[2.6rem] leading-relaxed">
          {notes.map(n => (
            <li key={n}>{n}</li>
          ))}
          <li className="opacity-80">Estimasi ini terbatas, jadi jangan dijadikan satu-satunya dasar.</li>
        </ul>
      )}
    </div>
  )
}
