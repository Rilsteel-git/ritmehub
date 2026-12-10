'use client'

import { useActionState } from 'react'
import { syncGarmin, type SyncResult } from '../server/actions'
import { buttonClass, Icon } from './ui'

/** Manual sync in the header (or the mobile menu); the server action does the work and reports back. */
export default function SyncControl({ variant = 'header' }: { variant?: 'header' | 'menu' }) {
  const [result, action, pending] = useActionState<SyncResult>(syncGarmin, null)
  const status = pending ? 'Sinkronisasi…' : (result?.message ?? 'Belum tersinkron hari ini')
  if (variant === 'menu') {
    return (
      <form action={action}>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="flex min-h-12 w-full items-center gap-3 rounded-[10px] px-4 py-2.5 text-left text-[14px] text-ws-sidebar-text transition-colors hover:bg-[#1b3b3d] hover:text-white disabled:opacity-70"
        >
          <Icon name="sync" className={`size-[18px] ${pending ? 'animate-spin' : ''}`} />
          <span className="min-w-0">
            <span className="block">{pending ? 'Sinkronisasi…' : 'Sinkronkan Garmin'}</span>
            <small
              role="status"
              className={`block truncate text-[12px] ${result && !result.ok ? 'text-[#ffb4a8]' : 'text-[#a6bfba]'}`}
            >
              {status}
            </small>
          </span>
        </button>
      </form>
    )
  }
  return (
    <form action={action} className="flex items-center gap-3">
      <small
        role="status"
        className={`sr-only max-w-[220px] truncate text-[12px] lg:not-sr-only ${result && !result.ok ? 'text-ws-error' : 'text-ws-text-muted'}`}
      >
        {status}
      </small>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className={buttonClass('secondary', '!min-h-10 !px-3.5 !py-2 text-[13px]')}
      >
        <Icon name="sync" className={`size-4 ${pending ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">{pending ? 'Sinkronisasi…' : 'Sinkronkan'}</span>
      </button>
    </form>
  )
}
