'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { LEGACY_HASHES } from '../nav'

/** Keeps old bookmarks such as /workspace#settings working by moving them to the real route. */
export default function LegacyHashRedirect() {
  const router = useRouter()
  useEffect(() => {
    const target = LEGACY_HASHES[window.location.hash.slice(1)]
    if (target && target !== window.location.pathname) router.replace(target)
  }, [router])
  return null
}
