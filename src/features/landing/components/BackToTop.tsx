'use client'

import { useScrolledPast } from '../hooks'

export default function BackToTop() {
  const visible = useScrolledPast(700)
  return (
    <a
      href="#top"
      aria-label="Kembali ke atas"
      tabIndex={visible ? 0 : -1}
      className={`fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-ink text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange hover:text-ink ${
        visible ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
      </svg>
    </a>
  )
}
