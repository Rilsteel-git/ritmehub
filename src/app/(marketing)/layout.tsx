import type { ReactNode } from 'react'
import { fontVariables } from '@/styles/fonts'
import '@/styles/marketing.css'

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <div className={`${fontVariables} min-h-screen bg-paper font-body text-ink antialiased`}>{children}</div>
}
