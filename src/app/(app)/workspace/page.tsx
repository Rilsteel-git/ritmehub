import { redirect } from 'next/navigation'
import { workspaceRedirect } from '@/features/auth/owner-session'
import LegacyPage from '@/features/legacy/LegacyPage'

export const dynamic = 'force-dynamic'

export default async function WorkspacePage() {
  const target = await workspaceRedirect()
  if (target) redirect(target)
  return (
    <LegacyPage
      template="app.html"
      styles={['tokens.css', 'styles.css']}
      scripts={['tokens.js', 'history.js', 'analytics.js', 'design.js', 'app.js']}
    />
  )
}
