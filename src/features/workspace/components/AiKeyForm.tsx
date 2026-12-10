'use client'

import { useActionState } from 'react'
import { deleteAiKeyAction, saveAiKeyAction, type SyncResult } from '../server/actions'
import { buttonClass } from './ui'

async function run(_previous: SyncResult, form: FormData): Promise<SyncResult> {
  if (form.get('intent') === 'delete') return deleteAiKeyAction()
  const key = form.get('key')
  return saveAiKeyAction(typeof key === 'string' ? key : '')
}

const inputClass =
  'h-11 w-full min-w-0 rounded-xl border border-ws-border bg-white px-4 font-mono text-[13px] outline-none focus:border-ws-green sm:max-w-[420px]'

/** Paste or remove the Anthropic API key. It goes to the server once, is stored encrypted and never comes back. */
export default function AiKeyForm({ saved }: { saved: boolean }) {
  const [result, action, pending] = useActionState(run, null)
  return (
    <form action={action} className="mt-5">
      <label htmlFor="ai-key" className="mb-2 block text-[13px] font-semibold">
        {saved ? 'Ganti key AI' : 'API key Anthropic'}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id="ai-key"
          name="key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="Tempel API key dari Claude Console"
          disabled={pending}
          className={inputClass}
        />
        <button type="submit" name="intent" value="save" disabled={pending} className={buttonClass('primary')}>
          {pending ? 'Menyimpan…' : saved ? 'Simpan key baru' : 'Simpan key AI'}
        </button>
        {saved && (
          <button
            type="submit"
            name="intent"
            value="delete"
            disabled={pending}
            formNoValidate
            className={buttonClass('secondary')}
          >
            Hapus key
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
