import type { Metadata } from 'next'
import { buttonClass, Card, CardHead, Note, Notice, PageIntro, Pill } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { getGarminApiKey } from '@/lib/env/server'

export const metadata: Metadata = { title: 'Pengaturan' }

const DATA = [
  'Aktivitas & riwayat latihan',
  'Pace, HR & detail split',
  'Tidur & metrik pemulihan',
  'Profil & perangkat yang diizinkan',
]

export default async function SettingsPage() {
  await requireWorkspace(routes.settings)
  // Only whether a key exists is used; the value never leaves the server.
  const connected = getGarminApiKey() !== null

  return (
    <>
      <PageIntro
        eyebrow="PENGATURAN"
        title="Koneksi Garmin"
        description="Satu sumber data untuk aktivitas, analisis, dan coach pribadi."
      />
      <Card className="max-w-[860px]">
        <CardHead
          title="Garmin Connect"
          kicker="Sumber data latihanmu"
          aside={connected ? <Pill>Key terpasang di server</Pill> : <Pill tone="warning">Belum terhubung</Pill>}
        />
        <p className="text-[14px]">
          Hubungkan Garmin untuk membaca aktivitas dan metrik yang diizinkan. Profil dan hasil latihan yang tersedia
          tidak perlu diisi ulang.
        </p>
        <details className="group mt-5">
          <summary className={`${buttonClass('primary')} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            {connected ? 'Cara memperbarui koneksi' : 'Hubungkan Garmin'}
          </summary>
          <div className="mt-5">
            <Notice tone="info">
              Koneksi dipasang di server lewat variabel lingkungan <code>GARMIN_PERSONAL_API_KEY</code> (lihat README).
              Jangan memasukkan API key ke browser.
            </Notice>
            <a
              className="text-[14px] font-semibold text-ws-green underline underline-offset-4"
              href="https://developer.garmin.com/gc-developer-program/personal/personal-faq/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dokumentasi Garmin
            </a>
          </div>
        </details>
        <ul className="mt-6 divide-y divide-ws-border border-t border-ws-border">
          {DATA.map(item => (
            <li key={item} className="flex justify-between gap-4 py-4 text-[14px]">
              <span>{item}</span>
              <small className="text-[12px] whitespace-nowrap text-ws-text-muted">
                {connected ? 'Lihat Aktivitas Garmin' : 'Belum tersinkron'}
              </small>
            </li>
          ))}
        </ul>
        <Note>
          Cakupan data bergantung API dan perangkat.{' '}
          {connected
            ? 'Untuk sync manual, gunakan tombol Sinkronkan di bagian atas.'
            : 'Tombol Sinkronkan baru muncul setelah Garmin terhubung.'}
        </Note>
      </Card>
    </>
  )
}
