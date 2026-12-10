import { NextResponse, type NextRequest } from 'next/server'
import { DEMO_COOKIE } from '@/features/auth/cookies'
import { isSupabaseConfigured } from '@/lib/env/public'
import { createSupabaseServerClient } from '@/lib/supabase/server'

/** Sign out (form POST, so a link or prefetch can never log the user out). */
export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient()
    await supabase.auth.signOut()
  }
  const response = NextResponse.redirect(new URL('/', request.url), 303)
  response.cookies.delete(DEMO_COOKIE)
  return response
}
