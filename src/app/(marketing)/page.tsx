import LegacyPage from '@/features/legacy/LegacyPage'

export default function LandingPage() {
  return <LegacyPage template="index.html" styles={['landing.css']} scripts={['landing.js']} />
}
