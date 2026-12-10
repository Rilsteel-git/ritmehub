import type { Metadata } from 'next'
import Link from 'next/link'
import { formatDistance, formatDuration, formatStartedAt } from '@/features/activities/format'
import { garminState } from '@/features/garmin/state'
import Toast from '@/features/workspace/components/Toast'
import PlanTabs from '@/features/workspace/components/PlanTabs'
import {
  buttonClass,
  Card,
  EmptyState,
  Eyebrow,
  Notice,
  PageIntro,
  Pill,
  twoCols,
} from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { daysUntil, localDay, todayIso, weekDates, weekPattern, type SessionKind } from '@/features/workspace/plan'
import { readDemoState } from '@/features/workspace/server/demo-store'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Rencana latihan' }

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const SESSION_LABEL: Record<SessionKind, string> = { easy: 'Easy run', long: 'Long run' }
const SESSION_HINT: Record<SessionKind, string> = {
  easy: 'Lari santai dengan intensitas ringan untuk menjaga kebiasaan dan membangun volume.',
  long: 'Sesi terpanjang pekan ini, dijalankan pelan dan stabil.',
}
const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

const dayNumber = (iso: string) => Number(iso.slice(8))
const monthOf = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1]
const dateLabel = (iso: string) => `${dayNumber(iso)} ${monthOf(iso)} ${iso.slice(0, 4)}`

type WeekActivity = {
  garmin_activity_id: string
  name: string | null
  started_at: string | null
  distance_m: number | string | null
  duration_s: number | string | null
}

export default async function PlanPage({ searchParams }: PageProps<'/workspace/plan'>) {
  await requireWorkspace(routes.plan)
  const { day, saved } = await searchParams
  const { profile } = await readDemoState()

  const today = todayIso()
  const dates = weekDates(today)
  const todayIndex = dates.indexOf(today)
  const parsed = Number(day)
  const selected = Number.isInteger(parsed) && parsed >= 1 && parsed <= 7 ? parsed - 1 : todayIndex
  const pattern = weekPattern(profile.available)

  // Real activities from Garmin for this week, grouped by calendar day (UTC+7).
  const garmin = await garminState()
  const byDay = new Map<string, WeekActivity[]>()
  if (garmin.connected) {
    const next = new Date(Date.parse(`${dates[6]}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
    const { data } = await garmin.supabase
      .from('activities')
      .select('garmin_activity_id,name,started_at,distance_m,duration_s')
      .eq('user_id', garmin.userId)
      .gte('started_at', `${dates[0]}T00:00:00+07:00`)
      .lt('started_at', `${next}T00:00:00+07:00`)
      .order('started_at', { ascending: true })
    for (const item of data ?? []) {
      const key = localDay(item.started_at)
      if (key) byDay.set(key, [...(byDay.get(key) ?? []), item])
    }
  }

  const picked = pattern[selected]
  const done = byDay.get(dates[selected]) ?? []
  const left = daysUntil(profile.event, today)
  const range =
    monthOf(dates[0]) === monthOf(dates[6])
      ? `${dayNumber(dates[0])}–${dayNumber(dates[6])} ${monthOf(dates[6])} ${dates[6].slice(0, 4)}`
      : `${dayNumber(dates[0])} ${monthOf(dates[0])} – ${dayNumber(dates[6])} ${monthOf(dates[6])} ${dates[6].slice(0, 4)}`

  return (
    <>
      <Toast show={saved === '1'} param="saved">
        Target berhasil tersimpan
      </Toast>
      <PlanTabs active="plan" />
      <PageIntro
        eyebrow="RENCANA MINGGUAN"
        title="Konsisten, dengan ruang untuk pulih."
        description={`Pekan ${range}.`}
      />
      <Notice>
        {profile.available
          ? `Pola pekan ini mengikuti ketersediaanmu (${profile.available} hari per minggu): hanya sebaran hari latihan dan istirahat. Belum memperhitungkan riwayat latihan, cedera, dan jarak event.`
          : 'Atur ketersediaan latihan di Target & event agar pola pekan ini terisi.'}
      </Notice>

      <nav aria-label="Hari dalam pekan" className="my-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-7">
        {dates.map((date, i) => {
          const sessions = byDay.get(date) ?? []
          const meters = sessions.reduce((sum, s) => sum + (Number(s.distance_m) || 0), 0)
          return (
            <Link
              key={date}
              href={`${routes.plan}?day=${i + 1}`}
              scroll={false}
              aria-current={i === selected ? 'date' : undefined}
              className="min-h-[150px] rounded-2xl border border-ws-border bg-ws-surface px-3 py-4 shadow-card hover:border-[#91ac9e] aria-[current=date]:border-2 aria-[current=date]:border-ws-green aria-[current=date]:bg-ws-success-background aria-[current=date]:px-[11px] aria-[current=date]:py-[15px]"
            >
              <small className="font-mono text-[11px] font-medium uppercase">
                {DAYS[i]}
                {i === todayIndex && ' · hari ini'}
              </small>
              <strong className="mt-2 mb-3 block font-heading text-[26px] font-extrabold">{dayNumber(date)}</strong>
              <span className="block text-[12px] leading-normal">
                {pattern[i] ? SESSION_LABEL[pattern[i]] : profile.available ? 'Istirahat' : 'Belum diatur'}
              </span>
              {sessions.length > 0 && (
                <span className="mt-1.5 block text-[12px] font-semibold text-ws-green">
                  Selesai · {formatDistance(meters)}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className={twoCols}>
        <Card>
          <Pill>{i18nDay(selected, dates[selected])}</Pill>
          <h2 className="mt-5 font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {picked ? SESSION_LABEL[picked] : profile.available ? 'Istirahat' : 'Belum ada pola'}
          </h2>
          <p className="mt-3 text-[14px] text-ws-text-muted">
            {picked
              ? SESSION_HINT[picked]
              : profile.available
                ? 'Hari tanpa sesi terjadwal, untuk pemulihan.'
                : 'Atur ketersediaan latihan di Target & event untuk mengisi pola pekan.'}
          </p>
          <h3 className="mt-6 mb-2 text-[13px] font-semibold">Aktivitas dari Garmin</h3>
          {done.length ? (
            <ul className="divide-y divide-ws-border">
              {done.map(item => (
                <li key={item.garmin_activity_id} className="flex items-center justify-between gap-4 py-3 text-[14px]">
                  <span className="min-w-0">
                    <strong className="block truncate">{item.name ?? 'Aktivitas'}</strong>
                    <small className="text-[12px] text-ws-text-muted">{formatStartedAt(item.started_at)}</small>
                  </span>
                  <span className="text-right font-heading font-extrabold">
                    {formatDistance(item.distance_m)}
                    <small className="block font-body text-[12px] font-medium text-ws-text-muted">
                      {formatDuration(item.duration_s)}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Belum ada aktivitas.">
              {garmin.connected
                ? 'Belum ada rekaman Garmin di hari ini. Tekan Sinkronkan setelah selesai berlatih.'
                : 'Hubungkan Garmin di Pengaturan agar aktivitasmu muncul di sini.'}
            </EmptyState>
          )}
        </Card>
        <Card>
          <Eyebrow>EVENT BERIKUTNYA</Eyebrow>
          <h2 className="font-heading text-[24px] font-extrabold tracking-[-0.03em]">
            {profile.goal || 'Target pribadi'}
          </h2>
          <p className="mt-1 text-[14px] text-ws-text-muted">
            {profile.event ? dateLabel(profile.event) : 'Tanggal belum ditentukan'} · {profile.sport}
            {profile.finish && ` · target ${profile.finish}`}
          </p>
          <p className="mt-3 font-heading text-[28px] leading-none font-extrabold">
            {left === null
              ? 'Belum ada hitung mundur'
              : left > 0
                ? `${left} hari lagi`
                : left === 0
                  ? 'Hari ini!'
                  : 'Event sudah lewat'}
          </p>
          {left !== null && left > 7 && (
            <p className="mt-1 text-[13px] text-ws-text-muted">Sekitar {Math.floor(left / 7)} minggu lagi.</p>
          )}
          <Link href={routes.targets} className={buttonClass('secondary', 'mt-5')}>
            Atur target event
          </Link>
        </Card>
      </div>
    </>
  )
}

function i18nDay(index: number, iso: string) {
  return `${['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'][index]}, ${dayNumber(iso)} ${monthOf(iso)}`
}
