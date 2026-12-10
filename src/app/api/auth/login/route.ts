import type { NextRequest } from 'next/server'
import { parseCredentials } from '@/features/auth/credentials'
import { isSupabaseConfigured } from '@/lib/env/public'
import { apiError, apiJson } from '@/lib/http'
import { createSupabaseServerClient } from '@/lib/supabase/server'

/** Email + password sign-in. On success the Supabase session cookie is set and `redirect` says where to go. */
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) return apiError('not_configured', 'Login belum tersedia: Supabase belum dikonfigurasi.')
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError('invalid_request', 'Format permintaan tidak valid.')
  }
  const parsed = parseCredentials(body)
  if (!parsed.ok) return apiError('invalid_request', parsed.message)
  const { email, password, next } = parsed.value

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    if (error.code === 'email_not_confirmed') {
      return apiError('unauthenticated', 'Email belum dikonfirmasi. Buka tautan konfirmasi di emailmu.')
    }
    // One message for wrong email or password, so the endpoint does not reveal which accounts exist.
    return apiError('unauthenticated', 'Email atau kata sandi salah.')
  }
  return apiJson({ redirect: next })
}
