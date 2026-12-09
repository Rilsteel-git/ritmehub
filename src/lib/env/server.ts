import 'server-only'

/**
 * Server-only configuration. Secrets are read here and nowhere else, so they can never be
 * imported into a client bundle (`server-only` fails the build if that happens).
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** UUID of the single Supabase user allowed to use the app, or null when not set. */
export function getOwnerUserId(): string | null {
  const value = process.env.RITME_OWNER_USER_ID?.trim()
  if (!value) return null
  if (!UUID.test(value)) throw new Error('RITME_OWNER_USER_ID must be a Supabase user UUID')
  return value
}

export function getGarminApiKey(): string | null {
  return process.env.GARMIN_PERSONAL_API_KEY?.trim() || null
}
