import type { Metadata } from 'next'
import { Card, CardHead, Note, PageIntro, Pill } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import { recentWakeMinutes, syncCoverage, type SyncCoverage } from '@/features/garmin/state'
import { formatDay } from '@/features/garmin/format'
import { formatClock, summarizeWake } from '@/features/garmin/wake'
import { hasAiKey } from '@/features/ai/key-store'
import AiKeyForm from '@/features/workspace/components/AiKeyForm'
import GarminConnection from '@/features/workspace/components/GarminConnection'
import { isSupabaseConfigured } from '@/lib/env/public'

export const metadata: Metadata = { title: 'Pengaturan' }

const DATA = [
  'Aktivitas & riwayat latihan',
  'Pace, HR & detail split',
  'Tidur & metrik pemulihan',
  'Profil & perangkat yang diizinkan',
]

const FULL_DAYS = 28

/** What the sync has stored so far, and whether HRV and resting-HR baselines can form. Counts only, no health values. */
function HistoryStatus({ coverage }: { coverage: SyncCoverage }) {
  const full = coverage.days >= FULL_DAYS && coverage.withHrv >= 5
  const tiles = [
    { label: 'Hari tersinkron', value: coverage.days },
    { label: 'Dengan data tidur', value: coverage.withSleep },
    { label: 'Dengan HRV', value: coverage.withHrv },
    { label: 'Aktivitas', value: coverage.activities },
  ]
  return (
    <div className="mt-6 rounded-2xl border border-ws-border bg-ws-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="font-heading text-[16px] font-extrabold tracking-[-0.02em]">Riwayat tersinkron</strong>
        <Pill tone={full ? 'success' : 'warning'}>{full ? 'Cukup untuk baseline' : 'Masih terisi'}</Pill>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(tile => (
          <div key={tile.label} className="rounded-xl bg-ws-surface-subtle px-3.5 py-3">
            <dd className="font-heading text-[26px] leading-none font-extrabold tabular-nums">{tile.value}</dd>
            <dt className="mt-1.5 text-[12px] text-ws-text-muted">{tile.label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-3.5 text-[13px] leading-relaxed text-ws-text-muted">
        {full
          ? `Riwayat sejak ${coverage.firstDay ? formatDay(coverage.firstDay) : '—'} sudah cukup untuk membandingkan HRV dan denyut istirahat dengan rata-ratamu sendiri.`
          : 'Ritme membutuhkan sekitar 4 pekan riwayat dan minimal 5 hari HRV untuk membandingkan kondisimu dengan rata-ratamu sendiri. Tekan Sinkronkan: sinkron pertama mengambil sekitar 8 pekan ke belakang, selama Garmin memilikinya.'}
      </p>
    </div>
  )
}

export default async function SettingsPage() {
  await requireWorkspace(routes.settings)
  // "Connected" means the owner pasted a key and Garmin accepted it; the key itself stays encrypted on the server.
  let connected = false
  let aiSaved = false
  let wake: ReturnType<typeof summarizeWake> = null
  let coverage: SyncCoverage | null = null
  if (isSupabaseConfigured()) {
    const session = await ownerSession()
    connected = session.ok && (await isGarminConnected(session.supabase, session.user.id))
    aiSaved = session.ok && (await hasAiKey(session.supabase))
    if (session.ok && connected) {
      wake = summarizeWake(await recentWakeMinutes(session.supabase, session.user.id))
      coverage = await syncCoverage(session.supabase, session.user.id)
    }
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
        {connected && coverage && <HistoryStatus coverage={coverage} />}
        {connected && (
          <div className="mt-4 rounded-xl border border-ws-border bg-ws-surface-subtle px-4 py-3 text-[13px]">
            <strong className="block">Jam sync yang disarankan</strong>
            {wake ? (
              <p className="mt-1 text-ws-text-muted">
                Kamu biasanya bangun sekitar {formatClock(wake.wake)} (rata-rata {wake.nights} malam terakhir). Sync
                paling pas sekitar <strong className="text-ws-text">{formatClock(wake.sync)}</strong>, saat tidur, HRV,
                dan Body Battery pagi sudah lengkap. Jam ke Garmin Connect biasanya sudah otomatis lewat ponsel; ini jam
                untuk Ritme menarik data dari akun Garmin-mu.
                {wake.nights < 3 && ' Datanya baru sedikit, jadi angka ini bisa berubah.'}
              </p>
            ) : (
              <p className="mt-1 text-ws-text-muted">
                Belum ada data tidur dengan jam bangun. Tekan Sinkronkan setelah bangun beberapa hari; jam yang pas akan
                muncul di sini.
              </p>
            )}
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
      <Card className="mt-6 max-w-[860px]">
        <CardHead
          title="AI untuk rencana latihan"
          kicker="Opsional"
          aside={aiSaved ? <Pill>Key tersimpan</Pill> : <Pill tone="warning">Belum ada key</Pill>}
        />
        <p className="text-[14px]">
          Saat kamu menyimpan target, AI menyempurnakan rencana: penjelasan, saran, dan penyesuaian kecil per pekan.
          Batas aman tetap dijaga aplikasi. Tanpa key, rencana tetap memakai aturan sederhana.
        </p>
        <AiKeyForm saved={aiSaved} />
        <p className="mt-4 text-[13px] text-ws-text-muted">
          Pakai API key dari Claude Console (akun API, bukan langganan Claude), ditagih per pemakaian, sekitar beberapa
          sen per rencana. Key disimpan terenkripsi dan tidak pernah ditampilkan lagi. Yang dikirim ke AI hanya
          ringkasan: target, rata-rata km mingguan dan pace, serta rata-rata tidur, HRV, dan denyut istirahat tujuh
          hari. Tanpa tanggal, nama aktivitas, atau data harian.
        </p>
      </Card>
    </>
  )
}
