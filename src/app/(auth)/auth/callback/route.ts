import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, supabaseConfigured } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  if (!supabaseConfigured()) return NextResponse.redirect(new URL('/login?error=config', request.url))
  const code = request.nextUrl.searchParams.get('code')
  if (!code) return NextResponse.redirect(new URL('/login?error=code', request.url))
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  return NextResponse.redirect(new URL(error ? '/login?error=auth' : '/workspace', request.url))
}
