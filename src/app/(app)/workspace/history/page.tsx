import type { Metadata } from 'next'
import ActivityTable from '@/features/activities/components/ActivityTable'
import { garminState } from '@/features/garmin/state'
import ReadinessCard from '@/features/workspace/components/ReadinessCard'
import { loadTodayPanel } from '@/features/workspace/server/today-data'
import LoadChart from '@/features/workspace/components/LoadChart'
import HistoryFilter from '@/features/workspace/components/HistoryFilter'
import { Card, CardHead, EmptyState, Note, Notice, PageIntro } from '@/features/workspace/components/ui'
import { parseHistoryQuery } from '@/features/workspace/history'
import { routes } from '@/features/workspace/nav'
import { todayIso } from '@/features/workspace/plan'
import { weeklyLoad } from '@/features/workspace/readiness'
import { fmtPace } from '@/features/workspace/run-stats'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Riwayat latihan' }

export default async function HistoryPage({ searchParams }: PageProps<'/workspace/history'>) {
  await requireWorkspace(routes.history)
  const { query, bounds, error } = parseHistoryQuery(await searchParams)
  const garmin = await garminState()
  // Real activities for the chosen range; calendar days are read in Garmin's account time zone (UTC+7 here).
  const real = garmin.connected
    ? ((
        await garmin.supabase
          .from('activities')
          .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr,rpe')
          .eq('user_id', garmin.userId)
          .gte('started_at', `${bounds.from}T00:00:00+07:00`)
          .lt(
            'started_at',
            `${new Date(Date.parse(`${bounds.to}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)}T00:00:00+07:00`,
          )
          .order('started_at', { ascending: false })
      ).data ?? [])
    : []
  // The load chart always looks at the last four weeks, whatever range the filter shows.
  const today = todayIso()
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10)
  const recent = garmin.connected
    ? ((
        await garmin.supabase
          .from('activities')
          .select('started_at,duration_s,rpe')
          .eq('user_id', garmin.userId)
          .gte('started_at', `${since}T00:00:00+07:00`)
      ).data ?? [])
    : []
  const reference = bounds.to < today ? bounds.to : today
  const panel = garmin.connected ? await loadTodayPanel(today, reference) : null
  const realMeters = real.reduce((sum, item) => sum + (Number(item.distance_m) || 0), 0)
  const realSeconds = real.reduce((sum, item) => sum + (Number(item.duration_s) || 0), 0)
  const realDays = new Set(real.map(item => item.started_at?.slice(0, 10)).filter(Boolean)).size

  return (
    <>
      <PageIntro
        eyebrow="RIWAYAT LATIHAN"
        title="Lihat progres dari waktu ke waktu."
        description="Pilih tanggal dan periode, lalu buka sesi untuk melihat analisis lengkap."
      />
      {garmin.connected && (
        <div className="mb-6 grid items-start gap-6 xl:grid-cols-2">
          <LoadChart load={weeklyLoad(recent, today)} />
          {panel && <ReadinessCard view={panel.view} paces={panel.paces} dateLabel={panel.dateLabel} session />}
        </div>
      )}
      {error && <Notice tone="error">{error} Menampilkan periode bawaan.</Notice>}

      <Card>
        <CardHead title="Progres dalam rentang pilihanmu." />
        {/* Keyed so the inputs reset to the applied filter after each navigation. */}
        <HistoryFilter key={JSON.stringify(query)} query={query} />

        <p aria-live="polite" className="mt-2 text-[14px]">
          <strong>
            {bounds.from} sampai {bounds.to}
          </strong>{' '}
          · {real.length} sesi ditemukan
        </p>

        <dl className="my-5 grid grid-cols-2 gap-5 border-y border-ws-border py-6 lg:grid-cols-4">
          {[
            ['Total jarak', (realMeters / 1000).toFixed(1), 'km'],
            ['Jumlah sesi', String(real.length), ''],
            ['Hari dengan rekaman', String(realDays), ''],
            ['Pace rata-rata bergerak', fmtPace(realMeters > 0 ? realSeconds / (realMeters / 1000) : null), '/km'],
          ].map(([label, value, unit]) => (
            <div key={label}>
              <dt className="text-[12px] text-ws-text-muted">{label}</dt>
              <dd className="mt-2 font-heading text-[28px] leading-none font-extrabold">
                {value} {unit && <small className="font-body text-[12px] font-medium text-ws-text-muted">{unit}</small>}
              </dd>
            </div>
          ))}
        </dl>

        {real.length ? (
          <ActivityTable activities={real} />
        ) : (
          <EmptyState title="Belum ada aktivitas di rentang ini.">
            {garmin.connected
              ? 'Tidak ada aktivitas Garmin yang tersinkron untuk tanggal ini. Coba rentang lain atau tekan Sinkronkan.'
              : 'Hubungkan Garmin di Pengaturan agar riwayat latihanmu muncul di sini.'}
          </EmptyState>
        )}
        <Note>
          Angka hanya menjumlahkan rekaman yang tersedia, bukan membuktikan seluruh aktivitas periode itu lengkap. Hari
          tanpa rekaman tidak otomatis berarti istirahat.
        </Note>
      </Card>
    </>
  )
}
