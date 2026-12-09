import 'server-only'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '@/lib/env/public'
import { getOwnerUserId } from '@/lib/env/server'
import type { ApiError } from '@/lib/http'
import { createSupabaseServerClient, type SupabaseServerClient } from '@/lib/supabase/server'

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

/**
 * Page guard for the workspace. In demo mode (no Supabase) it lets everyone through;
 * otherwise it returns where to redirect, or null when access is allowed.
 */
export async function workspaceRedirect(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return '/login'
  const owner = getOwnerUserId()
  if (owner && user.id !== owner) return '/login?error=access'
  return null
}
