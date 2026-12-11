import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Offline' }

/** Shown by the service worker when a page cannot be reached. Static: it holds no personal data. */
export default function OfflinePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-ws-canvas px-6 text-center text-ws-text">
      <div className="max-w-sm">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-ws-accent font-heading text-[26px] font-extrabold text-ws-primary">
          r.
        </div>
        <h1 className="mt-6 font-heading text-[28px] leading-tight font-extrabold tracking-[-0.04em]">
          Kamu sedang offline.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ws-text-muted">
          Ritme butuh internet untuk menampilkan data latihanmu. Datamu tidak disimpan di perangkat ini, jadi tidak ada
          yang bisa ditampilkan tanpa koneksi. Nyalakan internet, lalu coba lagi.
        </p>
      </div>
    </main>
  )
}
