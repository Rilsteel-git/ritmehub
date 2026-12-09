import 'server-only'
import { createSupabaseServerClient, supabaseConfigured } from '@/lib/supabase/server'

/** Resolves the signed-in user and confirms it is the single configured owner. */
export async function ownerSession() {
  if (!supabaseConfigured()) return { error: 'Supabase belum dikonfigurasi.', status: 503 } as const
  const owner = process.env.RITME_OWNER_USER_ID
  if (!owner) return { error: 'RITME_OWNER_USER_ID belum diatur.', status: 503 } as const
  const supabase = await createSupabaseServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return { error: 'Masuk terlebih dahulu.', status: 401 } as const
  if (user.id !== owner) return { error: 'Akun ini tidak memiliki akses.', status: 403 } as const
  return { supabase, user } as const
}

/**
 * Page guard for the workspace. In demo mode (no Supabase) it lets everyone through;
 * otherwise it returns where to redirect, or null when access is allowed.
 */
export async function workspaceRedirect(): Promise<string | null> {
  if (!supabaseConfigured()) return null
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return '/login'
  const owner = process.env.RITME_OWNER_USER_ID
  if (owner && user.id !== owner) return '/login?error=access'
  return null
}
