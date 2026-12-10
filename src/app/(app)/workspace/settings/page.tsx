import type { Metadata } from 'next'
import { Card, CardHead, Note, Notice, PageIntro, Pill } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import GarminConnection from '@/features/workspace/components/GarminConnection'
import { getGarminApiKey } from '@/lib/env/server'
import { isSupabaseConfigured } from '@/lib/env/public'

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
  const keyInstalled = getGarminApiKey() !== null
  // "Connected" means the owner pressed Hubungkan and Garmin accepted the key, not just that a key is present.
  let connected = false
  if (isSupabaseConfigured()) {
    const session = await ownerSession()
    connected = session.ok && (await isGarminConnected(session.supabase, session.user.id))
  }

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
          aside={connected ? <Pill>Terhubung</Pill> : <Pill tone="warning">Belum terhubung</Pill>}
        />
        <p className="text-[14px]">
          Hubungkan Garmin untuk membaca aktivitas dan metrik yang diizinkan. Profil dan hasil latihan yang tersedia
          tidak perlu diisi ulang.
        </p>
        <GarminConnection connected={connected} />
        {!connected && !keyInstalled && (
          <div className="mt-5">
            <Notice tone="info">
              Key Garmin belum dipasang di server. Buat Personal API key di Garmin Connect, lalu isi variabel{' '}
              <code>GARMIN_PERSONAL_API_KEY</code> di server (lihat README). Jangan memasukkan API key ke browser.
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
        )}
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
