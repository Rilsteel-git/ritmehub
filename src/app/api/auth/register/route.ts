import type { NextRequest } from 'next/server'
import { NEXT_COOKIE, nextCookieOptions } from '@/features/auth/cookies'
import { parseCredentials } from '@/features/auth/credentials'
import { isSupabaseConfigured } from '@/lib/env/public'
import { apiError, apiJson } from '@/lib/http'
import { createSupabaseServerClient } from '@/lib/supabase/server'

/**
 * Creates an account. If the Supabase project requires email confirmation, the user is asked to
 * confirm first (the callback then continues to `next`); otherwise they are signed in right away.
 */
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured())
    return apiError('not_configured', 'Registrasi belum tersedia: Supabase belum dikonfigurasi.')
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError('invalid_request', 'Format permintaan tidak valid.')
  }
  const parsed = parseCredentials(body, { requireName: true })
  if (!parsed.ok) return apiError('invalid_request', parsed.message)
  const { email, password, name, next } = parsed.value

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name }, emailRedirectTo: `${request.nextUrl.origin}/auth/callback` },
  })
  if (error) {
    if (error.code === 'weak_password')
      return apiError('invalid_request', 'Kata sandi terlalu lemah. Gunakan kombinasi yang lebih kuat.')
    return apiError('invalid_request', 'Akun belum bisa dibuat. Coba lagi atau gunakan email lain.')
  }

  if (data.session) return apiJson({ redirect: next })
  const response = apiJson({
    // Same answer whether or not the email was already registered.
    message: 'Hampir selesai! Buka tautan konfirmasi yang kami kirim ke emailmu, lalu kamu akan langsung masuk.',
  })
  response.cookies.set(NEXT_COOKIE, next, nextCookieOptions)
  return response
}
