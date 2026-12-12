import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ActivityTableRow } from '@/features/activities/types'
import { formatDistance, formatDuration, formatHeartRate, formatStartedAt } from '@/features/activities/format'
import { weekDistances } from '@/features/activities/week'
import { formatDay, formatNumber, formatSpan, latestWith } from '@/features/garmin/format'
import type { DailyView } from '@/features/garmin/state'
import { routes } from '../nav'
import { RouteArt } from './art'
import {
  buttonClass,
  Card,
  CardHead,
  EmptyState,
  Eyebrow,
  Icon,
  MetricCard,
  metricsGrid,
  Note,
  PageIntro,
  textLink,
  twoCols,
} from './ui'

const longDate = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
})
const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' })

/** Garmin sends status NONE when it has no verdict; say nothing then. */
const hrvStatus = (status: string | null) =>
  status && status.toUpperCase() !== 'NONE' ? ` · ${status.toLowerCase()}` : ''

const when = (row: { day: string } | null) => (row ? formatDay(row.day) : 'Belum ada data')

/** Same layout as the demo dashboard, filled from Garmin; anything Garmin has not sent is an empty state. */
export default function LiveDashboard({
  daily,
  recent,
  thisWeek,
  readiness,
  today = null,
}: {
  daily: DailyView[]
  /** Latest activities, newest first. */
  recent: ActivityTableRow[]
  /** Activities from this week, for the distance total and chart. */
  thisWeek: ActivityTableRow[]
  /** Shown right under the page title, e.g. today's readiness. */
  readiness?: ReactNode
  /** Today's day (YYYY-MM-DD, UTC+7), to tell last night's sleep from an older night. */
  today?: string | null
}) {
  const sleep = latestWith(daily, 'sleep_seconds')
  const hrv = latestWith(daily, 'hrv_last_night')
  const resting = latestWith(daily, 'resting_hr')
  // Garmin files a night under the day it ends, so a night counts as "semalam" only when its row is today's.
  const lastNight = (row: { day: string } | null) => row?.day === today
  const week = weekDistances(thisWeek)
  const maxKm = Math.max(...week.days.map(d => d.km))
  const startDay = Number(week.start.slice(8))
  const endDay = Number(week.end.slice(8))
  const range =
    week.start.slice(5, 7) === week.end.slice(5, 7)
      ? `${startDay}–${endDay} ${monthName.format(new Date(`${week.end}T00:00:00Z`))}`
      : `${startDay} ${monthName.format(new Date(`${week.start}T00:00:00Z`))} – ${endDay} ${monthName.format(new Date(`${week.end}T00:00:00Z`))}`

  return (
    <>
      <PageIntro
        eyebrow={longDate.format(new Date()).toUpperCase()}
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
        <section className="relative flex min-w-0 flex-col gap-6 overflow-hidden rounded-[24px] bg-ws-primary p-6 text-white sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(252,96,47,.28),transparent_68%)]"
          />
          <Eyebrow className="!mb-0 !text-ws-accent">
            <Icon name="spark" className="size-4" /> SARAN COACH HARI INI
          </Eyebrow>
          <div className="relative flex flex-1 items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-[clamp(26px,2.6vw,38px)] leading-[1.05] font-extrabold tracking-[-0.045em]">
                Saran coach
                <br />
                <span className="text-ws-accent">belum tersedia.</span>
              </h2>
              <p className="mt-3 max-w-[460px] text-[14px] text-white/70">
                Saran sesi berikutnya muncul setelah ada aktivitas latihan dan AI coach terhubung.
              </p>
              <ol className="mt-5 grid max-w-[460px] gap-2">
                {['Sinkronkan aktivitas lari dari Garmin', 'Hubungkan AI coach di Pengaturan'].map((step, i) => (
                  <li
                    key={step}
                    className="flex items-center gap-3 rounded-xl bg-white/[.06] px-3.5 py-2.5 text-[13px]"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ws-accent font-heading text-[12px] font-extrabold text-ws-accent-text">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <RouteArt />
          </div>
          {/* Phase 2: the personal coach page is hidden from the menu, so its entry button waits too.
          <div>
            <Link href={routes.coach} className={buttonClass('accent')}>
              Buka coach pribadi <Icon name="spark" className="size-4" />
            </Link>
          </div>
          */}
        </section>

        {readiness ?? (
          <Card className="flex flex-col">
            <h2 className="text-[16px] font-bold">Kesiapan latihan</h2>
            <div className="flex flex-1 items-center">
              <EmptyState title="Skor kesiapan belum tersedia.">
                Skor muncul setelah ada cukup data latihan dan pemulihan.
              </EmptyState>
            </div>
          </Card>
        )}
      </div>

      <div className={metricsGrid}>
        <MetricCard
          label={sleep && !lastNight(sleep) ? 'Tidur terakhir' : 'Tidur semalam'}
          value={formatSpan(sleep?.sleep_seconds ?? null)}
          icon="moon"
          note={sleep && !lastNight(sleep) ? `${when(sleep)} · malam tadi belum tercatat` : when(sleep)}
        />
        <MetricCard
          label={hrv && !lastNight(hrv) ? 'HRV terakhir' : 'HRV malam'}
          value={formatNumber(hrv?.hrv_last_night ?? null)}
          unit={hrv ? 'ms' : undefined}
          icon="activity"
          note={`${when(hrv)}${hrv ? hrvStatus(hrv.hrv_status) : ''}`}
        />
        <MetricCard
          label="Denyut istirahat"
          value={formatNumber(resting?.resting_hr ?? null)}
          unit={resting ? 'bpm' : undefined}
          icon="heart"
          note={when(resting)}
        />
        <MetricCard
          label="Jarak pekan ini"
          value={thisWeek.length ? week.totalKm.toFixed(1) : '—'}
          unit={thisWeek.length ? 'km' : undefined}
          icon="route"
          note={thisWeek.length ? `Dari ${thisWeek.length} sesi pekan ini` : 'Belum ada aktivitas pekan ini'}
        />
      </div>

      <div className={twoCols}>
        <Card>
          <CardHead
            title="Konsistensi minggu ini"
            kicker={`${range} · jarak per hari`}
            aside={
              <Link href={routes.activities} className={`text-[13px] ${textLink}`}>
                Lihat riwayat
              </Link>
            }
          />
          {thisWeek.length ? (
            <>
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
                aria-label={`Jarak per hari pekan ini, total ${week.totalKm.toFixed(1)} km.`}
              >
                {week.days.map(d => (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                    <i
                      className={`block w-full max-w-12 rounded-md ${d.km ? 'bg-chart-actual' : 'bg-[#e7ebe5]'}`}
                      style={{ height: d.km ? `${(d.km / maxKm) * 115}px` : '4px' }}
                    />
                    <span className="font-mono text-[11px] text-ws-text-muted">{d.letter}</span>
                  </div>
                ))}
              </div>
              <Note>
                Hari tanpa rekaman belum tentu hari istirahat. Kelengkapan sinkronisasi akan ditampilkan terpisah.
              </Note>
            </>
          ) : (
            <EmptyState title="Belum ada aktivitas pekan ini.">
              Aktivitas yang kamu rekam dengan jam Garmin dan sudah disinkronkan akan muncul di grafik ini.
            </EmptyState>
          )}
        </Card>

        <Card>
          <CardHead title="Sesi terakhirmu" />
          {recent.length ? (
            <ul className="divide-y divide-ws-border">
              {recent.map(item => (
                <li key={item.garmin_activity_id} className="flex items-center gap-4 py-4">
                  <span className="grid size-11 place-items-center rounded-xl bg-ws-surface-subtle">
                    <Icon name="activity" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[15px]">{item.name}</strong>
                    <small className="text-[12px] text-ws-text-muted">
                      {formatStartedAt(item.started_at)} · {formatDuration(item.duration_s)}
                    </small>
                  </span>
                  <span className="text-right font-heading text-[18px] font-extrabold">
                    {formatDistance(item.distance_m)}
                    <small className="block font-body text-[12px] font-medium text-ws-text-muted">
                      {formatHeartRate(item.avg_hr)}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Belum ada sesi.">
              Sesi latihan muncul di sini setelah kamu merekamnya dan menekan Sinkronkan.
            </EmptyState>
          )}
          <Link href={routes.activities} className={buttonClass('secondary', 'mt-4')}>
            Buka riwayat latihan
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
