import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { fontVariables } from '@/styles/fonts'
import '@/styles/app.css'

export const metadata: Metadata = {
  title: 'Ritme Assistant',
  description: 'Asisten pribadi untuk memahami aktivitas dan pemulihan olahraga.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
