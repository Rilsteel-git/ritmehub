/**
 * Public configuration (safe for proxy, server and client bundles).
 * Supabase is optional: when it is absent the app runs in demo mode.
 */
export type SupabaseConfig = { url: string; publishableKey: string }

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !publishableKey) return null
  if (!URL.canParse(url)) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not a valid URL')
  return { url, publishableKey }
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null
}
