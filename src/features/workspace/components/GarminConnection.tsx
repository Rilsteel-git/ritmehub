'use client'

import { useActionState } from 'react'
import { connectGarmin, disconnectGarmin, type SyncResult } from '../server/actions'
import { buttonClass, Icon } from './ui'

/** One result slot for both buttons, so the message always belongs to the action that ran last. */
async function run(_previous: SyncResult, form: FormData): Promise<SyncResult> {
  return form.get('intent') === 'disconnect' ? disconnectGarmin() : connectGarmin()
}

/** Connect and disconnect button for Garmin. Connecting checks the server's key with Garmin first. */
export default function GarminConnection({ connected }: { connected: boolean }) {
  const [result, action, pending] = useActionState(run, null)
  return (
    <form action={action} className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="submit"
        name="intent"
        value={connected ? 'disconnect' : 'connect'}
        disabled={pending}
        aria-busy={pending}
        className={buttonClass(connected ? 'secondary' : 'primary')}
      >
        <Icon name="sync" className={`size-4 ${pending ? 'animate-spin' : ''}`} />
        {connected ? (pending ? 'Memutus…' : 'Putuskan koneksi') : pending ? 'Menghubungkan…' : 'Hubungkan Garmin'}
      </button>
      <p
        role="status"
        className={`text-[13px] empty:hidden ${result && !result.ok ? 'font-semibold text-ws-error' : 'text-ws-text-muted'}`}
      >
        {result?.message}
      </p>
    </form>
  )
}
