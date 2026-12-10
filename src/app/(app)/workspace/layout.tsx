import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import { lastSyncedAt } from '@/features/garmin/state'
import Breadcrumb from '@/features/workspace/components/Breadcrumb'
import SidebarNav from '@/features/workspace/components/SidebarNav'
import SyncControl from '@/features/workspace/components/SyncControl'
import { Badge, Icon } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { isSupabaseConfigured } from '@/lib/env/public'
import { getGarminApiKey } from '@/lib/env/server'

export const metadata: Metadata = {
  title: { template: '%s · Ritme', default: 'Ritme' },
  robots: { index: false },
}

/**
 * Signed-in shell: dark sidebar, header with sync and account links, and the page. Each page checks access itself.
 * On mobile the sidebar is a top bar whose hamburger menu also holds the header's account actions.
 */
export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  // Read per request: the key is set on the server and must never be baked into a prerendered shell.
  await connection()
  // Connected once the owner pressed Hubungkan and Garmin accepted the key; a key alone is not enough.
  let garminConnected = false
  let lastSync: string | null = null
  if (isSupabaseConfigured() && getGarminApiKey() !== null) {
    const session = await ownerSession()
    garminConnected = session.ok && (await isGarminConnected(session.supabase, session.user.id))
    if (session.ok && garminConnected) lastSync = await lastSyncedAt(session.supabase, session.user.id)
  }
  return (
    <div className="min-h-screen bg-ws-canvas font-body text-[16px] leading-[1.65] text-ws-text antialiased md:grid md:grid-cols-[218px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)] [&_:focus-visible]:outline-ws-focus">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-ws-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Lewati ke konten
      </a>

      <aside className="relative z-40 flex min-w-0 items-center justify-between gap-4 bg-ws-sidebar px-[18px] py-3 text-ws-sidebar-text md:sticky md:z-auto md:flex-col md:items-stretch md:justify-start md:top-0 md:h-screen md:gap-6 md:overflow-y-auto md:px-4 md:py-7 lg:px-5">
        <Link href={routes.dashboard} aria-label="Ritme, hari ini" className="flex items-center gap-3 text-white">
          <span className="grid size-10 place-items-center rounded-xl bg-ws-accent font-heading text-[24px] font-extrabold tracking-[-1.5px] text-ws-accent-text">
            r.
          </span>
          <span>
            <strong className="block font-heading text-[25px] leading-none font-extrabold tracking-[-1px]">
              ritme.
            </strong>
            <small className="font-mono text-[8px] tracking-[1.2px] text-[#b9cdca]">YOUR PERSONAL RHYTHM</small>
          </span>
        </Link>
        <p className="hidden font-mono text-[10px] tracking-[1.6px] text-[#a6bfba] md:block">PERSONAL WORKSPACE</p>
        <SidebarNav garminConnected={garminConnected} lastSync={lastSync} />
        <div className="mt-auto hidden border-t border-white/10 pt-5 md:block">
          <Badge className="border-white/15 bg-white/5 text-[#a6bfba]">PROTOTYPE v0.5</Badge>
          <p className="mt-3 font-heading text-[15px] leading-relaxed font-semibold text-[#e7efeb]">
            Lebih paham datamu.
            <br />
            Lebih terarah langkahmu.
          </p>
          <small className="mt-3 block text-[12px] leading-relaxed text-[#a6bfba]">
            {garminConnected
              ? 'Angka di Hari ini, Riwayat, dan Aktivitas berasal dari Garmin-mu. Rencana dan Coach masih contoh.'
              : 'Mode eksplorasi. Metrik memakai data contoh sampai Garmin terhubung.'}
          </small>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-ws-border bg-white/86 px-[18px] md:h-[76px] md:px-6 lg:h-[84px] lg:px-10">
          <Breadcrumb />
          <div className="hidden items-center gap-3 md:flex">
            <span className="hidden xl:block">
              <Badge>{garminConnected ? 'DATA GARMIN' : 'DATA DEMO'}</Badge>
            </span>
            <SyncControl connected={garminConnected} lastSync={lastSync} />
            <Link
              href={routes.settings}
              aria-label="Pengaturan"
              title="Pengaturan"
              className="grid size-10 place-items-center rounded-xl border border-ws-border bg-ws-surface hover:bg-ws-surface-subtle"
            >
              <Icon name="settings" />
            </Link>
            <Link
              href={routes.profile}
              aria-label="My Profile"
              title="My Profile"
              className="grid size-10 place-items-center rounded-full bg-ws-primary text-[13px] font-bold text-white"
            >
              G
            </Link>
            <form method="post" action="/auth/logout">
              <button
                type="submit"
                aria-label="Keluar"
                title="Keluar"
                className="grid size-10 place-items-center rounded-xl border border-ws-border bg-ws-surface hover:bg-ws-surface-subtle"
              >
                <Icon name="logout" />
              </button>
            </form>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1480px] flex-1 px-[18px] pt-9 pb-12 md:px-6 lg:px-10">
          {children}
        </main>

        <footer className="flex flex-wrap justify-between gap-x-5 gap-y-1 border-t border-ws-border px-[18px] py-5 font-mono text-[10px] leading-[1.8] tracking-[0.2px] text-ws-text-muted md:px-6 lg:px-10">
          <Link href="/" className="hover:text-ws-text">
            RITME ASSISTANT / BERANDA
          </Link>
          <span>PROTOTYPE · AI COACH BELUM TERHUBUNG</span>
        </footer>
      </div>
    </div>
  )
}
