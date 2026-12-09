import { NextResponse } from 'next/server'
import { listActivities } from '@/features/activities/queries'
import { ownerSession } from '@/features/auth/owner-session'

export async function GET() {
  const session = await ownerSession()
  if ('error' in session) return NextResponse.json({ message: session.error }, { status: session.status })
  const { data, error } = await listActivities(session.supabase, session.user.id)
  if (error) return NextResponse.json({ message: 'Aktivitas belum bisa dimuat.' }, { status: 500 })
  return NextResponse.json({ activities: data }, { headers: { 'Cache-Control': 'no-store' } })
}
