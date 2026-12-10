import type { Metadata } from 'next'
import Link from 'next/link'
import { listActivities } from '@/features/activities/queries'
import { weekStart } from '@/features/activities/week'
import { garminState, listDaily } from '@/features/garmin/state'
import LiveDashboard from '@/features/workspace/components/LiveDashboard'
import { ReadinessDial, RouteArt } from '@/features/workspace/components/art'
import LegacyHashRedirect from '@/features/workspace/components/LegacyHashRedirect'
import {
  Badge,
  buttonClass,
  Card,
  CardHead,
  Eyebrow,
  Icon,
  MetricCard,
  metricsGrid,
  Note,
  PageIntro,
  Pill,
  textLink,
  twoCols,
} from '@/features/workspace/components/ui'
import { runFixtures } from '@/features/workspace/data/runs'
import { routes } from '@/features/workspace/nav'
import { fmtDuration, fmtPace, runTotals } from '@/features/workspace/run-stats'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Hari ini' }

const WEEK = [
  { day: 'S', km: 5 },
  { day: 'S', km: 0 },
  { day: 'R', km: 8.4 },
  { day: 'K', km: 0 },
  { day: 'J', km: 0 },
  { day: 'S', km: 0 },
  { day: 'M', km: 0 },
]

export default async function DashboardPage() {
  await requireWorkspace(routes.dashboard)
  const garmin = await garminState()
  if (garmin.connected) {
    const monday = weekStart(new Date())
    const [daily, recent, thisWeek] = await Promise.all([
      listDaily(garmin.supabase, garmin.userId),
      listActivities(garmin.supabase, garmin.userId, 3),
      garmin.supabase
        .from('activities')
        .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr')
        .eq('user_id', garmin.userId)
        .gte('started_at', `${monday}T00:00:00+07:00`)
        .order('started_at', { ascending: false }),
    ])
    return (
      <>
        <LegacyHashRedirect />
        <LiveDashboard daily={daily} recent={recent.data ?? []} thisWeek={thisWeek.data ?? []} />
      </>
    )
  }
  const latest = runFixtures[0]
  const total = runTotals(latest)
  const maxKm = Math.max(...WEEK.map(d => d.km))

  return (
    <>
      <LegacyHashRedirect />
      <PageIntro
        eyebrow="RABU, 9 DESEMBER 2026"
        title={
          <>
            Latihan terarah.
            <br />
            <span className="text-ws-green">Progres terukur.</span>
          </>
        }
        description="Sesi terakhir, tren pemulihan, dan langkah berikutnya dalam satu tempat."
        action={
          <span className="hidden font-mono text-[11px] text-ws-text-muted lg:block">PERSONAL TRAINING / OVERVIEW</span>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col gap-6 rounded-[24px] bg-ws-primary p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Eyebrow className="!mb-0 !text-ws-accent">
              <Icon name="spark" className="size-4" /> SARAN COACH HARI INI
            </Eyebrow>
            <Badge className="border-white/15 bg-white/5 text-white/70">SKENARIO DEMO</Badge>
          </div>
          <div className="flex items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-[clamp(26px,2.6vw,38px)] leading-[1.05] font-extrabold tracking-[-0.045em]">
                Jaga ritme.
                <br />
                <span className="text-ws-accent">Beri ruang untuk pulih.</span>
              </h2>
              <p className="mt-3 max-w-[460px] text-[14px] text-white/70">
                Contoh format sesi berikutnya: intensitas ringan, target yang jelas, dan alasan yang bisa kamu pahami.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5">
                <div>
                  <strong className="font-heading text-[26px] font-extrabold">
                    6 <small className="text-[14px]">km</small>
                  </strong>
                  <small className="block text-[12px] text-white/60">Total jarak contoh</small>
                </div>
                <div className="border-l border-white/10 pl-8">
                  <strong className="font-heading text-[26px] font-extrabold">7:00–7:30</strong>
                  <small className="block text-[12px] text-white/60">Pace utama / km · ilustrasi</small>
                </div>
              </div>
            </div>
            <RouteArt />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href={routes.run} className={buttonClass('accent')}>
              Lihat evaluasi sesi <Icon name="activity" className="size-4" />
            </Link>
            <small className="text-[12px] leading-relaxed text-white/55">
              Belum dipersonalisasi. AI coach belum terhubung.
            </small>
          </div>
        </section>

        <Card className="flex flex-col items-center text-center">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-[16px] font-bold">Kesiapan latihan</h2>
            <Pill tone="outline">CONTOH</Pill>
          </div>
          <div className="my-4">
            <ReadinessDial score={78} label="Skor kesiapan ilustrasi 78 dari 100" />
          </div>
          <h3 className="text-[15px] font-bold">Contoh indikator kesiapan</h3>
          <p className="mt-1 text-[13px] text-ws-text-muted">
            Nilai sintetis untuk review desain. Bukan penilaian kondisi tubuhmu.
          </p>
        </Card>
      </div>

      <div className={metricsGrid}>
        <MetricCard label="Tidur semalam" value="7j 24m" icon="moon" note="Durasi contoh · bukan data akun" />
        <MetricCard label="HRV malam" value="48" unit="ms" icon="activity" note="Belum dibandingkan baseline" />
        <MetricCard label="Denyut istirahat" value="54" unit="bpm" icon="heart" note="Metrik sintetis untuk demo" />
        <MetricCard label="Jarak pekan ini" value="13.4" unit="km" icon="route" note="Dari 2 sesi contoh pekan ini" />
      </div>

      <div className={twoCols}>
        <Card>
          <CardHead
            title="Konsistensi minggu ini"
            kicker="7–13 Desember · jarak per hari"
            aside={
              <Link href={routes.history} className={`text-[13px] ${textLink}`}>
                Lihat riwayat
              </Link>
            }
          />
          <div className="flex gap-4 text-[12px] text-ws-text-muted">
            <span className="flex items-center gap-1.5">
              <i className="size-2.5 rounded-sm bg-chart-actual" /> Rekaman tersedia
            </span>
            <span className="flex items-center gap-1.5">
              <i className="size-2.5 rounded-sm bg-[#e7ebe5]" /> Belum ada rekaman
            </span>
          </div>
          <div
            className="mt-5 flex h-36 items-end gap-3"
            role="img"
            aria-label="Jarak contoh: Senin 5 km, Rabu 8.4 km; hari lain belum ada rekaman."
          >
            {WEEK.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <i
                  className={`block w-full max-w-12 rounded-md ${d.km ? 'bg-chart-actual' : 'bg-[#e7ebe5]'}`}
                  style={{ height: d.km ? `${(d.km / maxKm) * 115}px` : '4px' }}
                />
                <span className="font-mono text-[11px] text-ws-text-muted">{d.day}</span>
              </div>
            ))}
          </div>
          <Note>
            Hari tanpa rekaman belum tentu hari istirahat. Kelengkapan sinkronisasi akan ditampilkan terpisah.
          </Note>
        </Card>

        <Card>
          <CardHead title="Sesi terakhirmu" kicker="Riwayat contoh" aside={<Pill tone="neutral">DEMO</Pill>} />
          <ul className="divide-y divide-ws-border">
            <li className="flex items-center gap-4 py-4">
              <span className="grid size-11 place-items-center rounded-xl bg-ws-surface-subtle">
                <Icon name="activity" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[15px]">{latest.label}</strong>
                <small className="text-[12px] text-ws-text-muted">
                  9 Desember · {fmtDuration(total.seconds)} menit
                </small>
              </span>
              <span className="text-right font-heading text-[18px] font-extrabold">
                {total.distance.toFixed(1)} km
                <small className="block font-body text-[12px] font-medium text-ws-text-muted">
                  {fmtPace(total.pace)} /km
                </small>
              </span>
            </li>
            <li className="flex items-center gap-4 py-4">
              <span className="grid size-11 place-items-center rounded-xl bg-ws-surface-subtle">
                <Icon name="heart" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[15px]">HR rata-rata</strong>
                <small className="text-[12px] text-ws-text-muted">Rata-rata berbobot durasi</small>
              </span>
              <span className="text-right font-heading text-[18px] font-extrabold">
                {total.hr}
                <small className="block font-body text-[12px] font-medium text-ws-text-muted">bpm</small>
              </span>
            </li>
          </ul>
          <Link href={routes.run} className={buttonClass('secondary', 'mt-4')}>
            Buka split per kilometer
          </Link>
        </Card>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-[20px] border border-ws-border bg-ws-surface-subtle p-5 sm:flex-row sm:items-center">
        <Icon name="calendar" className="size-6 text-ws-green" />
        <p className="flex-1 text-[14px]">
          <strong>Satu tujuan, rencana yang mengikuti progres.</strong>
          <br />
          <span className="text-ws-text-muted">
            Atur event dan target finish di Rencana Latihan sebagai konteks coach.
          </span>
        </p>
        <Link href={routes.targets} className={`text-[14px] ${textLink}`}>
          Atur target
        </Link>
      </div>
    </>
  )
}
