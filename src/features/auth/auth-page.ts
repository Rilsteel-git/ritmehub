import 'server-only'
import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from '@/lib/env/public'
import { safeNext } from './links'
import { currentViewer } from './owner-session'

export type SearchParams = Promise<Record<string, string | string[] | undefined>>

const ERRORS: Record<string, string> = {
  access: 'Akun ini tidak memiliki akses ke ruang pribadi Ritme.',
  auth: 'Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Coba masuk, atau daftar ulang.',
  code: 'Tautan konfirmasi tidak lengkap. Coba buka lagi dari emailmu.',
  config: 'Supabase belum dikonfigurasi.',
}

/** Shared setup for /login and /register: signed-in users skip straight to `next`. */
export async function resolveAuthPage(searchParams: SearchParams) {
  const params = await searchParams
  const next = safeNext(params.next)
  if ((await currentViewer()) === 'owner') redirect(next)
  const errorKey = typeof params.error === 'string' ? params.error : ''
  return { next, error: ERRORS[errorKey] ?? '', configured: isSupabaseConfigured() }
}
