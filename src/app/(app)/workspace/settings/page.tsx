import type { Metadata } from 'next'
import { Card, CardHead, Note, PageIntro, Pill } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import GarminConnection from '@/features/workspace/components/GarminConnection'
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
  // "Connected" means the owner pasted a key and Garmin accepted it; the key itself stays encrypted on the server.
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
        <p className="mt-4 text-[13px] text-ws-text-muted">
          Buat key di Garmin Connect (pengaturan akun, Personal API), lalu tempel di atas. Key disimpan terenkripsi dan
          tidak pernah ditampilkan lagi. Saat key kedaluwarsa, tempel yang baru di sini.{' '}
          <a
            className="font-semibold text-ws-green underline underline-offset-4"
            href="https://developer.garmin.com/gc-developer-program/personal/personal-faq/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Dokumentasi Garmin
          </a>
        </p>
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
