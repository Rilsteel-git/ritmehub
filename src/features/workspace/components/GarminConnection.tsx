'use client'

import { useActionState } from 'react'
import { connectGarmin, disconnectGarmin, type SyncResult } from '../server/actions'
import { buttonClass, Icon } from './ui'

/** One result slot for every button, so the message always belongs to the action that ran last. */
async function run(_previous: SyncResult, form: FormData): Promise<SyncResult> {
  if (form.get('intent') === 'disconnect') return disconnectGarmin()
  const key = form.get('key')
  return connectGarmin(typeof key === 'string' ? key : '')
}

const inputClass =
  'h-11 w-full min-w-0 rounded-xl border border-ws-border bg-white px-4 font-mono text-[13px] outline-none focus:border-ws-green sm:max-w-[420px]'

/**
 * Connect, replace the key, or disconnect. The key is typed here, sent once to the server, checked with Garmin and
 * stored encrypted; it never comes back to the browser.
 */
export default function GarminConnection({ connected }: { connected: boolean }) {
  const [result, action, pending] = useActionState(run, null)
  return (
    <form action={action} className="mt-5">
      <label htmlFor="garmin-key" className="mb-2 block text-[13px] font-semibold">
        {connected ? 'Ganti key (misalnya setelah kedaluwarsa)' : 'Personal API key Garmin'}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id="garmin-key"
          name="key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="Tempel key dari Garmin Connect"
          disabled={pending}
          className={inputClass}
        />
        <button
          type="submit"
          name="intent"
          value="connect"
          disabled={pending}
          aria-busy={pending}
          className={buttonClass('primary')}
        >
          <Icon name="sync" className={`size-4 ${pending ? 'animate-spin' : ''}`} />
          {pending ? 'Memeriksa…' : connected ? 'Simpan key baru' : 'Hubungkan Garmin'}
        </button>
        {connected && (
          <button
            type="submit"
            name="intent"
            value="disconnect"
            disabled={pending}
            formNoValidate
            className={buttonClass('secondary')}
          >
            Putuskan koneksi
          </button>
        )}
      </div>
      <p
        role="status"
        className={`mt-3 text-[13px] empty:hidden ${result && !result.ok ? 'font-semibold text-ws-error' : 'text-ws-text-muted'}`}
      >
        {result?.message}
      </p>
    </form>
  )
}
