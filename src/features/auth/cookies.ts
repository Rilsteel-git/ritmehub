/**
 * Cookies owned by the auth flow.
 *  - DEMO_COOKIE: a demo sign-in, honoured only while Supabase is NOT configured.
 *  - NEXT_COOKIE: where to go after the magic link, carried across the email round-trip.
 */
export const DEMO_COOKIE = 'ritme_demo'
export const NEXT_COOKIE = 'ritme_next'

const base = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

export const demoCookieOptions = { ...base, maxAge: 60 * 60 * 24 * 7 }
export const nextCookieOptions = { ...base, maxAge: 60 * 15 }
