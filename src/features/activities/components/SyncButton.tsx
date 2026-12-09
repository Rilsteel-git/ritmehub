'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SyncButton() {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function sync() {
    setBusy(true)
    setMessage('Sinkronisasi sedang berjalan…')
    try {
      const response = await fetch('/api/garmin/sync', { method: 'POST' })
      const data: { synced?: number; error?: { message?: string } } = await response.json()
      setMessage(
        response.ok ? `${data.synced ?? 0} aktivitas tersinkron.` : data.error?.message || 'Sinkronisasi gagal.',
      )
      if (response.ok) router.refresh()
    } catch {
      setMessage('Gagal menghubungi server.')
    }
    setBusy(false)
  }
  return (
    <div>
      <button
        type="button"
        onClick={sync}
        disabled={busy}
        style={{ padding: '12px 18px', borderRadius: 12, border: 0, background: '#fc602f', fontWeight: 700 }}
      >
        {busy ? 'Menyinkronkan…' : 'Sinkronkan Garmin'}
      </button>
      <p role="status">{message}</p>
    </div>
  )
}
