import { NextResponse } from 'next/server'
import { ownerSession } from '@/features/auth/owner-session'
import { syncRecentActivities } from '@/features/garmin/sync'

export const runtime = 'nodejs'

export async function POST() {
  const session = await ownerSession()
  if ('error' in session) return NextResponse.json({ message: session.error }, { status: session.status })
  const key = process.env.GARMIN_PERSONAL_API_KEY
  if (!key) return NextResponse.json({ message: 'Garmin Personal API key belum dikonfigurasi.' }, { status: 503 })
  try {
    return NextResponse.json(await syncRecentActivities(session.supabase, session.user.id, key))
  } catch (error) {
    console.error('Garmin sync failed:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ message: 'Sinkronisasi Garmin gagal. Periksa key, izin, dan konfigurasi database.' }, { status: 502 })
  }
}
