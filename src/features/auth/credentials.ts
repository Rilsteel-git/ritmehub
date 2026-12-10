import { safeNext } from './links'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PASSWORD_MIN = 8

export type Credentials = { email: string; password: string; name: string; next: string }

/** Parses and validates an auth request body; returns an error message (Bahasa Indonesia) when invalid. */
export function parseCredentials(
  body: unknown,
  { requireName = false } = {},
): { ok: true; value: Credentials } | { ok: false; message: string } {
  const input = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (!email || email.length > 254 || !EMAIL.test(email))
    return { ok: false, message: 'Masukkan alamat email yang valid.' }
  if (password.length < PASSWORD_MIN || password.length > 72) {
    return { ok: false, message: `Kata sandi minimal ${PASSWORD_MIN} karakter.` }
  }
  if (requireName && (!name || name.length > 80)) return { ok: false, message: 'Masukkan nama (maks. 80 karakter).' }
  return { ok: true, value: { email, password, name, next: safeNext(input.next) } }
}
