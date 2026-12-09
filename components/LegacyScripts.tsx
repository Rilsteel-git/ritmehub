'use client'

import { useEffect } from 'react'

export default function LegacyScripts({ files }: { files: string[] }) {
  useEffect(() => {
    const scoped = window as Window & { __ritmeLegacyLoading?: Partial<Record<string, Promise<void>>> }
    const key = files.join('|')
    scoped.__ritmeLegacyLoading ||= {}
    if (scoped.__ritmeLegacyLoading[key]) return
    async function load() {
      for (const file of files) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script')
          script.src = file
          script.onload = () => resolve()
          script.onerror = () => reject(new Error(`Failed to load ${file}`))
          document.body.appendChild(script)
        })
      }
    }
    scoped.__ritmeLegacyLoading[key] = load().catch(console.error)
  }, [files])
  return null
}
