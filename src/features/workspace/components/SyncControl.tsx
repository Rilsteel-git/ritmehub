'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { routes } from '../nav'
import { syncGarmin, type SyncResult } from '../server/actions'
import Toast from './Toast'
import { buttonClass, Icon } from './ui'

const syncTime = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})

/** Manual sync in the header (or the mobile menu); the server action does the work and reports back. */
export default function SyncControl({
  variant = 'header',
  connected,
  lastSync,
}: {
  variant?: 'header' | 'menu'
  connected: boolean
  /** ISO time of the last saved sync, or null when there is none yet. */
  lastSync: string | null
}) {
  const [result, action, pending] = useActionState<SyncResult>(syncGarmin, null)
  const status = pending
    ? 'Sinkronisasi…'
    : (result?.message ??
      (lastSync ? `Terakhir sinkron ${syncTime.format(new Date(lastSync))}` : 'Belum pernah tersinkron'))
  const toast = result?.at ? (
    <Toast key={result.at} show param="" tone={result.ok ? 'success' : 'error'}>
      {result.ok ? `Selamat! Data Garmin berhasil diperbarui. ${result.message}` : result.message}
    </Toast>
  ) : null
  // Nothing to sync until Garmin is connected: point to the connection page instead of offering a button that cannot work.
  if (!connected) {
    return variant === 'menu' ? (
      <Link
        href={routes.settings}
        className="flex min-h-12 w-full items-center gap-3 rounded-[10px] px-4 py-2.5 text-[14px] text-ws-sidebar-text transition-colors hover:bg-[#1b3b3d] hover:text-white"
      >
        <Icon name="sync" />
        <span className="min-w-0">
          <span className="block">Hubungkan Garmin</span>
          <small className="block text-[12px] text-[#a6bfba]">Belum terhubung</small>
        </span>
      </Link>
    ) : (
      <Link href={routes.settings} className={buttonClass('secondary', '!min-h-10 !px-3.5 !py-2 text-[13px]')}>
        <Icon name="sync" className="size-4" />
        <span className="hidden sm:inline">Hubungkan Garmin</span>
      </Link>
    )
  }
  if (variant === 'menu') {
    return (
      <form action={action}>
        {toast}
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
      {toast}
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
