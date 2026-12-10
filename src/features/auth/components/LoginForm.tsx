'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore, type FormEvent } from 'react'
import Wordmark from '@/features/landing/components/Wordmark'
import { safeNext } from '../links'

type Props = { next: string; demoMode: boolean; error: string }

const DESTINATIONS: Record<string, string> = {
  '#settings': 'Pengaturan koneksi Garmin',
  '#dashboard': 'Dashboard',
}

function subscribeHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function LoginForm({ next: requestedNext, demoMode, error }: Props) {
  const [message, setMessage] = useState(error)
  const [busy, setBusy] = useState(false)
  // A redirect from /workspace#settings lands here as /login?next=/workspace#settings:
  // the browser keeps the hash, so fold it back into `next`.
  const urlHash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => '',
  )
  const next = urlHash && !requestedNext.includes('#') ? safeNext(requestedNext + urlHash) : requestedNext

  const hash = next.includes('#') ? next.slice(next.indexOf('#')) : ''
  const destination = DESTINATIONS[hash]

  async function sendMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const email = new FormData(event.currentTarget).get('email')
    try {
      const response = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, next }),
      })
      const data: { message?: string; error?: { message?: string } } = await response.json()
      setMessage(data.error?.message || data.message || 'Periksa emailmu.')
    } catch {
      setMessage('Gagal menghubungi server. Coba lagi.')
    }
    setBusy(false)
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -bottom-1/3 -left-1/4 size-[760px] animate-float rounded-full bg-[radial-gradient(circle,#fc602f_0%,#fc602f00_62%)] opacity-70"
        />
        <Link href="/" aria-label="Kembali ke beranda Ritme" className="relative">
          <Wordmark inverted />
        </Link>
        <div className="relative">
          <span className="font-mono text-[11px] tracking-[1px] text-white/60">YOUR PERSONAL RHYTHM</span>
          <p className="mt-5 font-heading text-[clamp(40px,4.4vw,72px)] leading-[0.98] font-extrabold tracking-[-0.06em]">
            Kembali ke
            <br />
            <span className="text-orange">ritmemu.</span>
          </p>
        </div>
        <p className="relative font-mono text-[10px] text-white/50">PROTOTIPE · GARMIN & AI BELUM AKTIF</p>
      </section>

      <section className="flex flex-col justify-center px-6 py-14 sm:px-14">
        <div className="mx-auto w-full max-w-[420px] animate-rise">
          <Link href="/" className="text-[13px] text-muted hover:text-ink lg:hidden">
            ← ritme.
          </Link>
          <h1 className="mt-6 font-heading text-[40px] leading-[1.05] font-extrabold tracking-[-0.05em]">
            Masuk ke Ritme
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/75">
            {destination
              ? `Masuk dulu untuk membuka ${destination}.`
              : 'Ruang pribadimu hanya bisa dibuka setelah masuk.'}
          </p>

          {demoMode ? (
            <form method="post" action="/auth/demo" className="mt-8">
              <input type="hidden" name="next" value={next} />
              <p className="rounded-2xl border border-line bg-snow p-4 text-[13px] leading-relaxed text-muted">
                <span className="mr-2 rounded border border-muted/60 px-1.5 py-0.5 font-mono text-[10px]">DEMO</span>
                Supabase belum dikonfigurasi, jadi login memakai sesi demo dengan data contoh.
              </p>
              <button
                type="submit"
                className="mt-5 inline-flex min-h-13 w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-ink-soft"
              >
                Masuk mode demo
              </button>
            </form>
          ) : (
            <form onSubmit={sendMagicLink} className="mt-8">
              <label htmlFor="email" className="text-[13px] font-semibold">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-2 block min-h-13 w-full rounded-2xl border border-line bg-snow px-4 text-[15px] outline-none focus:border-ink"
              />
              <button
                disabled={busy}
                type="submit"
                className="mt-5 inline-flex min-h-13 w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-ink-soft disabled:opacity-60"
              >
                {busy ? 'Mengirim…' : 'Kirim tautan masuk'}
              </button>
              <p className="mt-3 text-[12px] text-muted">Tautan masuk dikirim melalui Supabase Auth.</p>
            </form>
          )}

          <p role="status" aria-live="polite" className="mt-5 min-h-6 text-[14px] text-[#8a2f12]">
            {message}
          </p>
        </div>
      </section>
    </main>
  )
}
