import { redirect } from 'next/navigation'
import { appRedirect } from '@/features/auth/owner-session'
import { APP_HOME } from '@/features/auth/links'
import LegacyPage from '@/features/legacy/LegacyPage'

export const dynamic = 'force-dynamic'

export default async function WorkspacePage() {
  // The URL hash (#settings, …) never reaches the server; the browser keeps it across
  // the redirect and the login form adds it back to `next`.
  const target = await appRedirect(APP_HOME)
  if (target) redirect(target)
  return (
    <LegacyPage
      template="app.html"
      styles={['tokens.css', 'styles.css']}
      scripts={['tokens.js', 'history.js', 'analytics.js', 'design.js', 'app.js']}
    />
  )
}
