import { NextResponse, type NextRequest } from 'next/server'
import { isSupabaseConfigured } from '@/lib/env/public'
import { createSupabaseServerClient } from '@/lib/supabase/server'

/** Sign out (form POST, so a link or prefetch can never log the user out). */
export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient()
    await supabase.auth.signOut()
  }
  return NextResponse.redirect(new URL('/', request.url), 303)
}
