import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import PwaRegister from '@/features/pwa/PwaRegister'
import SplashScreen, { splashGuard } from '@/features/pwa/SplashScreen'
import { fontVariables } from '@/styles/fonts'
import '@/styles/app.css'

export const metadata: Metadata = {
  title: 'Ritme Assistant',
  description: 'Asisten pribadi untuk memahami aktivitas dan pemulihan olahraga.',
  applicationName: 'Ritme',
  appleWebApp: { capable: true, title: 'Ritme', statusBarStyle: 'default' },
  icons: { icon: '/pwa-icon?size=192', apple: '/pwa-icon?size=180' },
}

export const viewport: Viewport = { themeColor: '#191e1b' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <script dangerouslySetInnerHTML={{ __html: splashGuard }} />
        <SplashScreen />
        {children}
        <PwaRegister />
      </body>
    </html>
  )
}
