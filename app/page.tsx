import LegacyScripts from '@/components/LegacyScripts'
import { legacyBody } from '@/lib/legacy'

const scripts = ['/landing.js']

export default async function LandingPage() {
  const html = await legacyBody('index.html')
  return <>
    <link rel="stylesheet" href="/landing.css" />
    <div dangerouslySetInnerHTML={{ __html: html }} />
    <LegacyScripts files={scripts} />
  </>
}
