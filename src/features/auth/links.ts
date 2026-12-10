/** Where the app lives once the user is signed in. */
export const APP_HOME = '/workspace'

/**
 * Builds a link to the login page that returns the user to `next` afterwards.
 * Public pages must link here instead of to the workspace directly.
 */
export function loginHref(next: string = APP_HOME) {
  return `/login?next=${encodeURIComponent(next)}`
}

/** Workspace screens addressed by the legacy hash router. */
export const workspaceScreens = {
  dashboard: `${APP_HOME}#dashboard`,
  garminSettings: `${APP_HOME}#settings`,
} as const

/**
 * Accepts only a same-site path (open-redirect safe); anything else falls back to the app home.
 * Rejects absolute URLs, protocol-relative `//host`, backslash tricks and control characters.
 */
export function safeNext(value: unknown): string {
  if (typeof value !== 'string' || value.length > 512) return APP_HOME
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return APP_HOME
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return APP_HOME
  // Never bounce back to an auth page (avoids loops).
  if (/^\/(login|register)(?:[?#/]|$)/.test(value)) return APP_HOME
  return value
}
