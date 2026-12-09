import { NextResponse } from 'next/server'
import { ownerSession } from '@/lib/auth'

export async function GET() {
  const session = await ownerSession()
  if ('error' in session) return NextResponse.json({ message: session.error }, { status: session.status })
  const { data, error } = await session.supabase.from('activities')
    .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr,source')
    .eq('user_id', session.user.id).order('started_at', { ascending: false }).limit(100)
  if (error) return NextResponse.json({ message: 'Aktivitas belum bisa dimuat.' }, { status: 500 })
  return NextResponse.json({ activities: data }, { headers: { 'Cache-Control': 'no-store' } })
}
