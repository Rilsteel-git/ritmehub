'use client'

import Link from 'next/link'
import { loginHref } from '@/features/auth/links'
import { navLinks } from '../content'
import { useScrolledPast } from '../hooks'
import Wordmark from './Wordmark'

/**
 * Fixed navigation. At the top of the page it spans the full width; once the user
 * scrolls it condenses into a floating dark pill (Migios-style), always in reach.
 */
export default function SiteNav() {
  const condensed = useScrolledPast(80)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4">
      <div
        className={`pointer-events-auto flex w-full items-center justify-between gap-4 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          condensed
            ? 'max-w-[760px] rounded-full bg-ink py-2 pr-2 pl-5 text-white shadow-[0_18px_50px_#12171433]'
            : 'max-w-[1680px] rounded-none bg-transparent px-[clamp(10px,4.2vw,64px)] py-3 sm:py-[14px]'
        }`}
      >
        <Link href="/" aria-label="Ritme Assistant, beranda" className="shrink-0">
          <Wordmark size={condensed ? 'sm' : 'md'} inverted={condensed} />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className={`hidden items-center gap-1 rounded-full p-1.5 transition-colors duration-500 md:flex ${
            condensed ? 'bg-transparent' : 'bg-snow'
          }`}
        >
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-full px-[15px] py-[9px] text-[13px] transition-colors ${
                condensed ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'hover:bg-paper-deep'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Plain <a>: the workspace is a separate (legacy) page, so a full navigation is intended. */}
        <a
          href={loginHref()}
          className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-5 text-[13px] font-semibold transition-all hover:-translate-y-0.5 sm:min-h-12 sm:px-6 sm:text-sm ${
            condensed ? 'bg-white text-ink hover:bg-orange' : 'bg-ink text-white hover:bg-ink-soft'
          }`}
        >
          Buka aplikasi
        </a>
      </div>
    </header>
  )
}
