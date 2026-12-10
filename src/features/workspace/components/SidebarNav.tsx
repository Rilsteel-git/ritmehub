'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { activeNav, NAV_ITEMS, routes } from '../nav'
import SyncControl from './SyncControl'
import { Icon, type IconName } from './ui'

const itemClass =
  'flex min-h-12 w-full items-center gap-3 rounded-[10px] px-4 py-2.5 text-left text-[14px] text-ws-sidebar-text transition-colors hover:bg-[#1b3b3d] hover:text-white aria-[current=page]:bg-ws-sidebar-active aria-[current=page]:font-bold aria-[current=page]:text-ws-sidebar-active-text'

/** Mobile-only account items; on desktop they live in the header. */
const ACCOUNT_ITEMS: { href: string; label: string; icon: IconName | 'avatar' }[] = [
  { href: routes.settings, label: 'Pengaturan', icon: 'settings' },
  { href: routes.profile, label: 'My Profile', icon: 'avatar' },
]

/**
 * Sidebar links on desktop. On mobile a hamburger button opens them as a panel under the top bar,
 * together with sync, settings, profile and sign out.
 */
export default function SidebarNav({
  garminConnected,
  lastSync,
}: {
  garminConnected: boolean
  lastSync: string | null
}) {
  const pathname = usePathname()
  const active = activeNav(pathname)
  const current = pathname.replace(/\/$/, '')
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)

  // Close the panel after navigating to another page.
  if (openedOn !== pathname) {
    setOpenedOn(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="workspace-nav"
        aria-label={open ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setOpen(value => !value)}
        className="grid size-10 place-items-center rounded-xl border border-white/15 text-white hover:bg-[#1b3b3d] md:hidden"
      >
        <Icon name={open ? 'close' : 'menu'} className="size-[22px]" />
      </button>

      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/40 md:hidden" />
      )}

      <div
        id="workspace-nav"
        className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-72px)] flex-col overflow-y-auto border-t border-white/10 bg-ws-sidebar px-4 pt-2 pb-4 shadow-lg md:static md:flex md:max-h-none md:overflow-visible md:border-0 md:p-0 md:shadow-none`}
      >
        <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === active ? 'page' : undefined}
              className={itemClass}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div
          aria-label="Akun"
          role="group"
          className="mt-2 flex flex-col gap-1 border-t border-white/10 pt-2 md:hidden"
        >
          <SyncControl variant="menu" connected={garminConnected} lastSync={lastSync} />
          {ACCOUNT_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === current ? 'page' : undefined}
              className={itemClass}
            >
              {item.icon === 'avatar' ? (
                <span className="grid size-[18px] place-items-center rounded-full bg-ws-primary text-[10px] font-bold text-white">
                  G
                </span>
              ) : (
                <Icon name={item.icon} />
              )}
              {item.label}
            </Link>
          ))}
          <form method="post" action="/auth/logout">
            <button type="submit" className={itemClass}>
              <Icon name="logout" />
              Keluar
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
