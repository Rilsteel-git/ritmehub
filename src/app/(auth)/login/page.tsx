import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import LoginForm from '@/features/auth/components/LoginForm'
import { safeNext } from '@/features/auth/links'
import { currentViewer } from '@/features/auth/owner-session'
import { isSupabaseConfigured } from '@/lib/env/public'

export const metadata: Metadata = { title: 'Masuk · Ritme Assistant' }
export const dynamic = 'force-dynamic'

const ERRORS: Record<string, string> = {
  access: 'Akun ini tidak memiliki akses ke ruang pribadi Ritme.',
  auth: 'Tautan masuk tidak valid atau sudah kedaluwarsa. Minta tautan baru.',
  code: 'Tautan masuk tidak lengkap. Minta tautan baru.',
  config: 'Supabase belum dikonfigurasi.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams
  const next = safeNext(params.next)
  const viewer = await currentViewer()
  // Already signed in: go straight to where the user was heading.
  if (viewer === 'owner' || viewer === 'demo') redirect(next)

  const errorKey = typeof params.error === 'string' ? params.error : ''
  return <LoginForm next={next} demoMode={!isSupabaseConfigured()} error={ERRORS[errorKey] ?? ''} />
}
