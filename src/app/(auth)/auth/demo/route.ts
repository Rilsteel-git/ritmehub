import { NextResponse, type NextRequest } from 'next/server'
import { DEMO_COOKIE, demoCookieOptions } from '@/features/auth/cookies'
import { safeNext } from '@/features/auth/links'
import { isSupabaseConfigured } from '@/lib/env/public'

/** Demo sign-in (form POST). Only exists while Supabase is not configured. */
export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) return NextResponse.redirect(new URL('/login', request.url), 303)
  const form = await request.formData()
  const response = NextResponse.redirect(new URL(safeNext(form.get('next')), request.url), 303)
  response.cookies.set(DEMO_COOKIE, '1', demoCookieOptions)
  return response
}
