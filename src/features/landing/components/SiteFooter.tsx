import Link from 'next/link'
import { loginHref, workspaceScreens } from '@/features/auth/links'
import Wordmark from './Wordmark'

export default function SiteFooter() {
  return (
    <footer className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-6 border-t border-line px-[clamp(22px,4.2vw,76px)] py-9">
      <Link href="/" aria-label="Ritme Assistant, beranda">
        <Wordmark size="sm" />
      </Link>
      <p className="text-[13px] text-muted">Asisten untuk ritme olahragamu.</p>
      <div className="flex flex-wrap items-center gap-5 text-[12px]">
        <a href="#aktivitas" className="hover:underline hover:underline-offset-4">
          Aktivitasmu
        </a>
        <a href="#cara-kerja" className="hover:underline hover:underline-offset-4">
          Cara kerja
        </a>
        {/* Garmin settings live inside the app: sign in first, then land on Settings. */}
        <a href={loginHref(workspaceScreens.garminSettings)} className="hover:underline hover:underline-offset-4">
          Koneksi Garmin
        </a>
        <span className="basis-full font-mono text-[9px] text-muted sm:basis-auto">
          © 2026 Ritme Assistant · Prototype
        </span>
      </div>
    </footer>
  )
}
