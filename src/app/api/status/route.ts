import { NextResponse } from 'next/server'
import { supabaseConfigured } from '@/lib/supabase/server'

export async function GET() {
  return NextResponse.json({
    mode: supabaseConfigured() ? 'configured' : 'demo',
    supabase: supabaseConfigured(),
    garmin: Boolean(process.env.GARMIN_PERSONAL_API_KEY),
    owner: Boolean(process.env.RITME_OWNER_USER_ID),
    ai: false,
  }, { headers: { 'Cache-Control': 'no-store' } })
}
