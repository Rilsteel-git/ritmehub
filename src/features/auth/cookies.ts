/**
 * Where to go after confirming a new account by email: carried across the email round-trip
 * in a short-lived httpOnly cookie (not in the redirect URL, so Supabase's redirect allow-list
 * stays a single exact URL).
 */
export const NEXT_COOKIE = 'ritme_next'

export const nextCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60,
}
