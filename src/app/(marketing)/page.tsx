import type { Metadata } from 'next'
import BackToTop from '@/features/landing/components/BackToTop'
import Closing from '@/features/landing/components/Closing'
import Features from '@/features/landing/components/Features'
import Hero from '@/features/landing/components/Hero'
import HowItWorks from '@/features/landing/components/HowItWorks'
import Highlights from '@/features/landing/components/Highlights'
import ProductPreview from '@/features/landing/components/ProductPreview'
import SiteFooter from '@/features/landing/components/SiteFooter'
import SiteNav from '@/features/landing/components/SiteNav'
import SportsBand from '@/features/landing/components/SportsBand'
import Statement from '@/features/landing/components/Statement'

export const metadata: Metadata = {
  title: 'Ritme Assistant · Temukan ritme olahragamu',
  description:
    'Asisten olahraga pribadi untuk memahami aktivitas, pemulihan, dan progres dari data Garmin. Jelajahi preview-nya sebelum masuk.',
}

export default function LandingPage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Lewati ke konten
      </a>
      <span id="top" />
      <SiteNav />
      <main id="main">
        <Hero />
        <Highlights />
        <Features />
        <SportsBand />
        <Statement />
        <ProductPreview />
        <HowItWorks />
        <Closing />
      </main>
      <SiteFooter />
      <BackToTop />
    </>
  )
}
