import Link from 'next/link'
import { formatDay, formatNumber, formatSpan, latestWith } from '@/features/garmin/format'
import type { DailyView } from '@/features/garmin/state'
import { formatDistance, formatDuration, formatHeartRate, formatStartedAt } from '@/features/activities/format'
import type { ActivityTableRow } from '@/features/activities/components/ActivityTable'
import { routes } from '../nav'
import {
  buttonClass,
  Card,
  CardHead,
  EmptyState,
  Icon,
  MetricCard,
  metricsGrid,
  Note,
  PageIntro,
  Pill,
  table,
  textLink,
  twoCols,
} from './ui'

const today = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
})

/** Garmin sends status NONE when it has no verdict; say nothing then. */
const hrvStatus = (status: string | null) =>
  status && status.toUpperCase() !== 'NONE' ? ` · ${status.toLowerCase()}` : ''

const from = (row: { day: string } | null) => (row ? `Data ${formatDay(row.day)}` : 'Belum ada data dari Garmin')

/** The signed-in dashboard once Garmin is connected: only numbers that came from Garmin, nothing illustrative. */
export default function LiveDashboard({ daily, activities }: { daily: DailyView[]; activities: ActivityTableRow[] }) {
  const sleep = latestWith(daily, 'sleep_seconds')
  const hrv = latestWith(daily, 'hrv_last_night')
  const resting = latestWith(daily, 'resting_hr')
  const steps = latestWith(daily, 'steps')

  return (
    <>
      <PageIntro
        eyebrow={today.format(new Date()).toUpperCase()}
        title={
          <>
            Datamu dari Garmin.
            <br />
            <span className="text-ws-green">Apa adanya.</span>
          </>
        }
        description="Tidur, detak jantung, dan langkah terbaru yang diambil dari akun Garmin-mu."
        action={<Pill>DATA GARMIN</Pill>}
      />

      <div className={metricsGrid}>
        <MetricCard
          label="Tidur terakhir"
          value={formatSpan(sleep?.sleep_seconds ?? null)}
          icon="moon"
          note={from(sleep)}
        />
        <MetricCard
          label="HRV malam"
          value={formatNumber(hrv?.hrv_last_night ?? null)}
          unit={hrv ? 'ms' : undefined}
          icon="activity"
          note={hrv ? `${from(hrv)}${hrvStatus(hrv.hrv_status)}` : from(null)}
        />
        <MetricCard
          label="Denyut istirahat"
          value={formatNumber(resting?.resting_hr ?? null)}
          unit={resting ? 'bpm' : undefined}
          icon="heart"
          note={from(resting)}
        />
        <MetricCard
          label="Langkah"
          value={formatNumber(steps?.steps ?? null)}
          icon="route"
          note={steps?.step_goal ? `${from(steps)} · target ${formatNumber(steps.step_goal)}` : from(steps)}
        />
      </div>

      <div className={twoCols}>
        <Card>
          <CardHead title="Harian terbaru" kicker="14 hari terakhir yang tersinkron" />
          {daily.length ? (
            <div className={`${table.wrap} !mt-0`}>
              <table className={table.table}>
                <thead>
                  <tr>
                    {['Tanggal', 'Tidur', 'Langkah', 'HR istirahat', 'Stres', 'HRV'].map(head => (
                      <th key={head} scope="col" className={table.th}>
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {daily.map(row => (
                    <tr key={row.day}>
                      <td className={`${table.td} font-semibold`}>{formatDay(row.day)}</td>
                      <td className={table.td}>{formatSpan(row.sleep_seconds)}</td>
                      <td className={table.td}>{formatNumber(row.steps)}</td>
                      <td className={table.td}>{formatHeartRate(row.resting_hr)}</td>
                      <td className={table.td}>{formatNumber(row.stress_level)}</td>
                      <td className={table.td}>{row.hrv_last_night == null ? '—' : `${row.hrv_last_night} ms`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Belum ada data harian.">
              Tekan Sinkronkan di bagian atas untuk mengambil tidur, langkah, dan detak jantung dari Garmin.
            </EmptyState>
          )}
          <Note>Tanda — berarti Garmin tidak mengirim nilai itu untuk hari tersebut, bukan nol.</Note>
        </Card>

        <Card>
          <CardHead
            title="Aktivitas terakhir"
            aside={
              <Link href={routes.activities} className={`text-[13px] ${textLink}`}>
                Lihat semua
              </Link>
            }
          />
          {activities.length ? (
            <ul className="divide-y divide-ws-border">
              {activities.map(item => (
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
            <EmptyState title="Belum ada aktivitas di Garmin.">
              Aktivitas muncul di sini setelah kamu merekam latihan dengan jam Garmin dan menyinkronkannya.
            </EmptyState>
          )}
          <Link href={routes.history} className={buttonClass('secondary', 'mt-4')}>
            Buka riwayat latihan
          </Link>
        </Card>
      </div>

      <p className="mt-6 text-[13px] text-ws-text-muted">
        Saran coach, rencana, dan analisis per kilometer menunggu data aktivitas dan AI coach, jadi belum ditampilkan di
        sini.
      </p>
    </>
  )
}
