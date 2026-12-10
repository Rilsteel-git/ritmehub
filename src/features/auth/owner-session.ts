import 'server-only'
import type { User } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { isSupabaseConfigured } from '@/lib/env/public'
import { getOwnerUserId } from '@/lib/env/server'
import type { ApiError } from '@/lib/http'
import { createSupabaseServerClient, type SupabaseServerClient } from '@/lib/supabase/server'
import { DEMO_COOKIE } from './cookies'
import { loginHref } from './links'

export type OwnerSession = { ok: true; supabase: SupabaseServerClient; user: User } | { ok: false; error: ApiError }

const fail = (code: ApiError['code'], message: string): OwnerSession => ({ ok: false, error: { code, message } })

/** Resolves the signed-in user and confirms it is the single configured owner. */
export async function ownerSession(): Promise<OwnerSession> {
  if (!isSupabaseConfigured()) return fail('not_configured', 'Supabase belum dikonfigurasi.')
  const owner = getOwnerUserId()
  if (!owner) return fail('not_configured', 'RITME_OWNER_USER_ID belum diatur.')
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return fail('unauthenticated', 'Masuk terlebih dahulu.')
  if (user.id !== owner) return fail('forbidden', 'Akun ini tidak memiliki akses.')
  return { ok: true, supabase, user }
}

/** Who is signed in: a demo visitor (no Supabase), the owner, someone else, or nobody. */
export type Viewer = 'demo' | 'owner' | 'other' | 'anonymous'

export async function currentViewer(): Promise<Viewer> {
  if (!isSupabaseConfigured()) {
    const jar = await cookies()
    return jar.get(DEMO_COOKIE)?.value === '1' ? 'demo' : 'anonymous'
  }
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return 'anonymous'
  const owner = getOwnerUserId()
  return owner && user.id !== owner ? 'other' : 'owner'
}

/**
 * Page guard for signed-in screens. Returns where to redirect (the login page, remembering
 * `next`), or null when access is allowed. Nobody reaches the app without signing in,
 * including in demo mode.
 */
export async function appRedirect(next: string): Promise<string | null> {
  const viewer = await currentViewer()
  if (viewer === 'anonymous') return loginHref(next)
  if (viewer === 'other') return '/login?error=access'
  return null
}
