'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'

export default function LoginPage() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const email = new FormData(event.currentTarget).get('email')
    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data: { message?: string; error?: { message?: string } } = await response.json()
      setMessage(data.error?.message || data.message || 'Periksa emailmu.')
    } catch {
      setMessage('Gagal menghubungi server. Coba lagi.')
    }
    setBusy(false)
  }
  return (
    <main style={{ maxWidth: 460, margin: '12vh auto', padding: 24, fontFamily: 'system-ui' }}>
      <Link href="/">← ritme.</Link>
      <h1>Masuk ke Ritme</h1>
      <p>Gunakan email pribadimu. Tautan masuk dikirim melalui Supabase Auth.</p>
      <form onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          style={{ display: 'block', width: '100%', padding: 12, margin: '8px 0 16px' }}
        />
        <button disabled={busy} type="submit" style={{ padding: '12px 18px' }}>
          {busy ? 'Mengirim…' : 'Kirim tautan masuk'}
        </button>
      </form>
      <p role="status">{message}</p>
    </main>
  )
}
