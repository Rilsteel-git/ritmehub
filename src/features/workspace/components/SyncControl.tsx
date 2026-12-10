'use client'

import { useActionState } from 'react'
import { syncGarmin, type SyncResult } from '../server/actions'
import { buttonClass, Icon } from './ui'

/** Manual sync in the header; the server action does the work and reports back. */
export default function SyncControl() {
  const [result, action, pending] = useActionState<SyncResult>(syncGarmin, null)
  const status = pending ? 'Sinkronisasi…' : (result?.message ?? 'Belum tersinkron hari ini')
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
