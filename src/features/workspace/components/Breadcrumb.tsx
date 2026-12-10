'use client'

import { usePathname } from 'next/navigation'
import { screenTitle } from '../nav'

export default function Breadcrumb() {
  return <span className="truncate text-[13px] text-ws-text-muted">Workspace / {screenTitle(usePathname())}</span>
}
