'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { activeNav, NAV_ITEMS } from '../nav'
import { Icon } from './ui'

export default function SidebarNav() {
  const active = activeNav(usePathname())
  return (
    <nav
      aria-label="Navigasi utama"
      className="flex gap-1 overflow-x-auto [scrollbar-width:none] md:flex-col md:overflow-visible"
    >
      {NAV_ITEMS.map(item => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === active ? 'page' : undefined}
          className="flex min-h-10 shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[12px] text-ws-sidebar-text transition-colors hover:bg-[#1b3b3d] hover:text-white aria-[current=page]:bg-ws-sidebar-active aria-[current=page]:font-bold aria-[current=page]:text-ws-sidebar-active-text md:min-h-12 md:gap-3 md:px-4 md:text-[14px]"
        >
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
