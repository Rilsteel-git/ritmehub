import type { NextRequest } from 'next/server'
import { isSupabaseConfigured } from '@/lib/env/public'
import { apiError, apiJson } from '@/lib/http'
import { createSupabaseServerClient } from '@/lib/supabase/server'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) return apiError('not_configured', 'Supabase belum dikonfigurasi.')
  let email: unknown
  try {
    email = (await request.json()).email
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
  return apiJson({ message: 'Jika email terdaftar, tautan masuk telah dikirim.' })
}
