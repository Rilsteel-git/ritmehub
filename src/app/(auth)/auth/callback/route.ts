import { NextResponse, type NextRequest } from 'next/server'
import { NEXT_COOKIE } from '@/features/auth/cookies'
import { safeNext } from '@/features/auth/links'
import { isSupabaseConfigured } from '@/lib/env/public'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.redirect(new URL('/login?error=config', request.url))
  const code = request.nextUrl.searchParams.get('code')
  if (!code) return NextResponse.redirect(new URL('/login?error=code', request.url))
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  const next = safeNext(request.cookies.get(NEXT_COOKIE)?.value)
  const response = NextResponse.redirect(new URL(error ? '/login?error=auth' : next, request.url))
  response.cookies.delete(NEXT_COOKIE)
  return response
}
