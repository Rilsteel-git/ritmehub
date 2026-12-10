import 'server-only'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { appRedirect } from '@/features/auth/owner-session'

/**
 * Sends anyone who is not the signed-in owner to the login page (remembering `path`).
 * Always evaluated per request, so a page is never prerendered with someone's access decision.
 */
export async function requireWorkspace(path: string) {
  await connection()
  const target = await appRedirect(path)
  if (target) redirect(target)
}
