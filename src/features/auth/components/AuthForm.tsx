'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore, type FormEvent } from 'react'
import Wordmark from '@/features/landing/components/Wordmark'
import { PASSWORD_MIN } from '../credentials'
import { safeNext } from '../links'
import AuthShowcase from './AuthShowcase'

type Mode = 'login' | 'register'
type Props = { mode: Mode; next: string; error: string; configured: boolean }

const DESTINATIONS: Record<string, string> = {
  '#settings': 'pengaturan koneksi Garmin',
  '#dashboard': 'dashboard',
}

const COPY = {
  login: {
    title: 'Masuk ke Ritme',
    submit: 'Masuk',
    busy: 'Memproses…',
    endpoint: '/api/auth/login',
    switchText: 'Belum punya akun?',
    switchLabel: 'Daftar',
    switchPath: '/register',
  },
  register: {
    title: 'Buat akun Ritme',
    submit: 'Daftar',
    busy: 'Membuat akun…',
    endpoint: '/api/auth/register',
    switchText: 'Sudah punya akun?',
    switchLabel: 'Masuk',
    switchPath: '/login',
  },
} as const

function subscribeHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const inputClass =
  'mt-2 block min-h-12 w-full rounded-xl border border-line bg-snow px-4 text-[15px] transition-colors outline-none placeholder:text-muted/60 focus:border-ink disabled:opacity-60'

export default function AuthForm({ mode, next: requestedNext, error, configured }: Props) {
  const copy = COPY[mode]
  const [status, setStatus] = useState<{ tone: 'error' | 'info'; text: string }>({ tone: 'error', text: error })
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // A redirect from /workspace#settings lands here as /login?next=/workspace#settings:
  // the browser keeps the hash, so fold it back into `next`.
  const urlHash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => '',
  )
  const next = urlHash && !requestedNext.includes('#') ? safeNext(requestedNext + urlHash) : requestedNext
  const destination = DESTINATIONS[next.includes('#') ? next.slice(next.indexOf('#')) : '']

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus({ tone: 'error', text: '' })
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch(copy.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(form), next }),
      })
      const data: { redirect?: string; message?: string; error?: { message?: string } } = await response.json()
      if (data.redirect) {
        // Full navigation: the workspace is a separate (legacy) page that needs the new session cookie.
        window.location.assign(safeNext(data.redirect))
        return
      }
      setStatus(
        data.error
          ? { tone: 'error', text: data.error.message || 'Terjadi kesalahan. Coba lagi.' }
          : { tone: 'info', text: data.message || '' },
      )
    } catch {
      setStatus({ tone: 'error', text: 'Gagal menghubungi server. Coba lagi.' })
    }
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[url(/patterns/topo.svg)] bg-size-[600px_600px]">
      <header className="mx-auto flex w-full max-w-[1680px] items-center justify-between px-[clamp(22px,4.2vw,76px)] py-6">
        <Link href="/" aria-label="Kembali ke beranda Ritme">
          <Wordmark size="sm" />
        </Link>
        <Link href="/" className="text-[13px] text-muted transition-colors hover:text-ink">
          ← Kembali ke beranda
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-[1680px] flex-1 gap-8 px-5 pt-2 pb-10 sm:px-[clamp(22px,4.2vw,76px)] lg:grid-cols-[1.15fr_1fr]">
        <AuthShowcase />
        <div className="flex items-center justify-center">
          <div className="w-full max-w-[440px] animate-rise rounded-[28px] bg-snow p-7 shadow-[0_24px_70px_#1217140f] sm:p-10">
            <h1 className="font-heading text-[34px] leading-[1.05] font-extrabold tracking-[-0.05em]">{copy.title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
              {destination
                ? `${mode === 'login' ? 'Masuk' : 'Daftar'} dulu untuk membuka ${destination}.`
                : mode === 'login'
                  ? 'Lanjutkan ke ruang pribadimu.'
                  : 'Mulai pahami aktivitas, pemulihan, dan tujuanmu.'}
            </p>

            {!configured && (
              <p className="mt-6 rounded-xl border border-line bg-paper px-4 py-3 text-[13px] leading-relaxed text-muted">
                {mode === 'login' ? 'Login' : 'Registrasi'} belum tersedia karena Supabase belum dikonfigurasi.
              </p>
            )}

            <form onSubmit={submit} className="mt-7 grid gap-5">
              <fieldset disabled={!configured || busy} className="grid gap-5">
                {mode === 'register' && (
                  <div>
                    <label htmlFor="name" className="text-[13px] font-semibold">
                      Nama
                    </label>
                    <input id="name" name="name" required maxLength={80} autoComplete="name" className={inputClass} />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="text-[13px] font-semibold">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@email.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="text-[13px] font-semibold">
                    Kata sandi
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={PASSWORD_MIN}
                      maxLength={72}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      aria-describedby={mode === 'register' ? 'password-hint' : undefined}
                      className={`${inputClass} pr-20`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(value => !value)}
                      aria-pressed={showPassword}
                      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-[12px] font-medium text-muted hover:bg-paper hover:text-ink"
                    >
                      {showPassword ? 'Sembunyi' : 'Lihat'}
                    </button>
                  </div>
                  {mode === 'register' && (
                    <p id="password-hint" className="mt-2 text-[12px] text-muted">
                      Minimal {PASSWORD_MIN} karakter.
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-ink-soft disabled:translate-y-0 disabled:opacity-50"
                >
                  {busy ? copy.busy : copy.submit}
                </button>
              </fieldset>
            </form>

            <p
              role="status"
              aria-live="polite"
              className={`mt-4 min-h-5 text-[14px] leading-relaxed ${status.tone === 'error' ? 'text-[#a3341a]' : 'text-forest'}`}
            >
              {status.text}
            </p>

            <p className="mt-4 border-t border-line pt-5 text-center text-[14px] text-muted">
              {copy.switchText}{' '}
              <Link
                href={`${copy.switchPath}?next=${encodeURIComponent(next)}`}
                className="font-semibold text-ink underline underline-offset-4 hover:text-orange"
              >
                {copy.switchLabel}
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
