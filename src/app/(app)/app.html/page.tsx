'use client'

import { useEffect } from 'react'

export default function OldAppLink() {
  useEffect(() => {
    window.location.replace(`/workspace${window.location.hash}`)
  }, [])
  return <p>Memindahkan ke ruang Ritme…</p>
}
