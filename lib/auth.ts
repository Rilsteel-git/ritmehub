import 'server-only'
import { createSupabaseServerClient, supabaseConfigured } from '@/lib/supabase/server'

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
