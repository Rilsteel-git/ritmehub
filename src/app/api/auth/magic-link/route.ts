import type { NextRequest } from 'next/server'
import { NEXT_COOKIE, nextCookieOptions } from '@/features/auth/cookies'
import { safeNext } from '@/features/auth/links'
import { isSupabaseConfigured } from '@/lib/env/public'
import { apiError, apiJson } from '@/lib/http'
import { createSupabaseServerClient } from '@/lib/supabase/server'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) return apiError('not_configured', 'Supabase belum dikonfigurasi.')
  let email: unknown
  let next: unknown
  try {
    ;({ email, next } = await request.json())
  } catch {
    return apiError('invalid_request', 'Format permintaan tidak valid.')
  }
  if (typeof email !== 'string' || email.length > 254 || !EMAIL.test(email)) {
    return apiError('invalid_request', 'Masukkan alamat email yang valid.')
  }
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${request.nextUrl.origin}/auth/callback` },
  })
  if (error) return apiError('invalid_request', 'Tautan belum bisa dikirim. Periksa akun dan konfigurasi Supabase.')
  // Same answer whether or not the account exists, so the endpoint does not reveal registered emails.
  const response = apiJson({ message: 'Jika email terdaftar, tautan masuk telah dikirim.' })
  // Kept in a cookie (not the redirect URL) so Supabase's redirect allow-list stays a single exact URL.
  response.cookies.set(NEXT_COOKIE, safeNext(next), nextCookieOptions)
  return response
}
