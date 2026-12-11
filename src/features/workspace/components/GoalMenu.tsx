'use client'

import Link from 'next/link'
import { useState } from 'react'
import { deleteTarget } from '../server/actions'
import { usePopover } from './fields/use-popover'

/** Three-dot menu of a saved target: change it, or delete it for good after a second confirmation. */
export default function GoalMenu({ id, editHref, label }: { id: string; editHref: string; label: string }) {
  const { open, setOpen, root } = usePopover()
  const [confirming, setConfirming] = useState(false)
  const toggle = () => {
    setConfirming(false)
    setOpen(!open)
  }
  return (
    <div ref={root} className="relative shrink-0">
      <button
        type="button"
        data-trigger
        aria-label={`Menu untuk ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="grid size-9 place-items-center rounded-lg text-ws-text-muted outline-none hover:bg-ws-surface-subtle focus-visible:ring-2 focus-visible:ring-ws-focus/30 aria-expanded:bg-ws-surface-subtle"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-[calc(100%+4px)] right-0 z-30 w-48 rounded-2xl border border-ws-border bg-ws-surface p-1.5 shadow-floating"
        >
          {confirming ? (
            <form action={deleteTarget} className="p-2">
              <input type="hidden" name="goalId" value={id} />
              <p className="mb-2 text-[12px] text-ws-text-muted">Hapus permanen? Tidak bisa dibatalkan.</p>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="h-8 flex-1 rounded-lg bg-ws-error px-2 text-[12px] font-semibold text-white"
                >
                  Ya, hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="h-8 flex-1 rounded-lg border border-ws-border px-2 text-[12px] font-semibold"
                >
                  Batal
                </button>
              </div>
            </form>
          ) : (
            <>
              <Link
                role="menuitem"
                href={editHref}
                className="block rounded-lg px-3 py-2 text-[13px] hover:bg-ws-surface-subtle"
              >
                Ubah
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => setConfirming(true)}
                className="block w-full rounded-lg px-3 py-2 text-left text-[13px] text-ws-error hover:bg-ws-surface-subtle"
              >
                Hapus
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
