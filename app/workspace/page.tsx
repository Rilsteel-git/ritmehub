import LegacyScripts from '@/components/LegacyScripts'
import { legacyBody } from '@/lib/legacy'
import { createSupabaseServerClient, supabaseConfigured } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

const scripts = ['/tokens.js', '/history.js', '/analytics.js', '/design.js', '/app.js']
export const dynamic = 'force-dynamic'

export default async function WorkspacePage() {
  if (supabaseConfigured()) {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
    const owner = process.env.RITME_OWNER_USER_ID
    if (owner && user.id !== owner) redirect('/login?error=access')
  }
  const html = await legacyBody('app.html')
  return <>
    <link rel="stylesheet" href="/tokens.css" />
    <link rel="stylesheet" href="/styles.css" />
    <div dangerouslySetInnerHTML={{ __html: html }} />
    <LegacyScripts files={scripts} />
  </>
}
