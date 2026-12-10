import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfig } from '@/lib/env/public'

/** Refreshes the Supabase session cookie before protected routes render. No-op in demo mode. */
export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig()
  if (!config) return NextResponse.next({ request })
  let response = NextResponse.next({ request })
  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  await supabase.auth.getClaims()
  return response
}

export const config = {
  matcher: ['/workspace/:path*', '/activities/:path*', '/login', '/register', '/api/:path*', '/auth/:path*'],
}
