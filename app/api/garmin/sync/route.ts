import { NextResponse } from 'next/server'
import { ownerSession } from '@/lib/auth'
import { fetchRecentActivities, mapActivity } from '@/lib/garmin/personal'

export const runtime = 'nodejs'

export async function POST() {
  const session = await ownerSession()
  if ('error' in session) return NextResponse.json({ message: session.error }, { status: session.status })
  const key = process.env.GARMIN_PERSONAL_API_KEY
  if (!key) return NextResponse.json({ message: 'Garmin Personal API key belum dikonfigurasi.' }, { status: 503 })
  try {
    const fetched = await fetchRecentActivities(key)
    const rows = fetched.map(item => mapActivity(session.user.id, item)).filter((row): row is NonNullable<typeof row> => row !== null)
    if (rows.length) {
      const { error } = await session.supabase.from('activities').upsert(rows, { onConflict: 'user_id,garmin_activity_id' })
      if (error) throw new Error('Database upsert failed')
    }
    return NextResponse.json({ synced: rows.length, fetched: fetched.length, source: 'garmin_personal' })
  } catch (error) {
    console.error('Garmin sync failed:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ message: 'Sinkronisasi Garmin gagal. Periksa key, izin, dan konfigurasi database.' }, { status: 502 })
  }
}
