import type { Metadata } from 'next'
import { resolveAuthPage, type SearchParams } from '@/features/auth/auth-page'
import AuthForm from '@/features/auth/components/AuthForm'

export const metadata: Metadata = { title: 'Daftar · Ritme Assistant' }
export const dynamic = 'force-dynamic'

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return <AuthForm mode="register" {...await resolveAuthPage(searchParams)} />
}
