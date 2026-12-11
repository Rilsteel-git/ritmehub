import { Icon, type IconName } from '@/features/workspace/components/ui'
import { formatClock, formatPace } from '../format'
import { estimateEffort } from '@/features/workspace/readiness'
import type { ActivityTableRow } from '../types'

export type FeedActivity = ActivityTableRow & { calories?: number | null; recovery_h?: number | null; source?: string }

const day = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})
const clock = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Bangkok',
})
const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' })
const km = (m: number | string | null) => (m != null ? (Number(m) / 1000).toFixed(2).replace('.', ',') : '—')
/** How a sport reads on the card: its Indonesian name and a pictogram. Unknown sports keep their own name and a pulse line. */
const sportOf = (sport: string | null | undefined): { label: string; icon: IconName } =>
  !sport || /run/i.test(sport)
    ? { label: 'Lari', icon: 'run' }
    : /walk|hike/i.test(sport)
      ? { label: 'Jalan', icon: 'walk' }
      : /ride|cycl|bike/i.test(sport)
        ? { label: 'Sepeda', icon: 'ride' }
        : /swim/i.test(sport)
          ? { label: 'Renang', icon: 'swim' }
          : { label: sport, icon: 'activity' }
const effortWord = (n: number) => (n <= 3 ? 'ringan' : n <= 5 ? 'sedang' : n <= 7 ? 'berat' : 'sangat berat')

/** What the watch's recovery time means for the next run, in one sentence. A rule of thumb from the hours alone. */
function recoveryAdvice(hours: number) {
  if (hours <= 12) return 'Pemulihan singkat. Besok boleh lari santai kalau badan terasa segar.'
  if (hours <= 24)
    return 'Beri tubuh satu hari. Pilih lari santai atau istirahat dulu, sesi keras menunggu sampai waktu di atas.'
  return 'Sesi ini cukup menguras. Istirahat atau jalan santai saja, dan jangan memaksa sesi keras sebelum waktu di atas.'
}

/** Recovery as a tap-to-open row: the hours up front, the time you are ready again and what to do inside. */
function Recovery({ hours, endedAt }: { hours: number; endedAt: Date | null }) {
  const ready = endedAt ? new Date(endedAt.getTime() + hours * 3_600_000) : null
  return (
    <details className="group overflow-hidden rounded-2xl bg-ws-surface-subtle">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[13px] font-semibold [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <Icon name="clock" className="size-4 text-ws-green" />
          Pulih ±{hours} jam
        </span>
        <Icon name="chevron" className="size-4 text-ws-text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-ws-border/70 px-4 pt-3.5 pb-4">
        {ready && (
          <>
            <p className="text-[11px] font-semibold tracking-wide text-ws-text-muted uppercase">Siap lari keras lagi</p>
            <p className="mt-1 font-heading text-[20px] leading-tight font-extrabold tracking-[-0.03em]">
              {day.format(ready)} · {clock.format(ready)}
            </p>
          </>
        )}
        <p className="mt-2.5 text-[13px] leading-relaxed">{recoveryAdvice(hours)}</p>
        <p className="mt-2 text-[12px] text-ws-text-muted">Perkiraan dari jam, bukan saran medis.</p>
      </div>
    </details>
  )
}

/** Month heading for a row, in the account's UTC+7 calendar. */
export const monthOf = (startedAt: string | null) =>
  startedAt ? monthName.format(new Date(startedAt)) : 'Tanpa tanggal'

/** One of the three numbers under the header: pace, time, heart rate. */
function Stat({ icon, label, value, unit }: { icon: IconName; label: string; value: string; unit?: string }) {
  return (
    <div className="min-w-0 px-2 py-4 text-center sm:px-5 sm:text-left">
      <dt className="flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wide text-ws-text-muted uppercase sm:justify-start">
        <Icon name={icon} className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-1.5 font-heading text-[21px] leading-none font-extrabold tracking-[-0.03em] tabular-nums sm:text-[24px]">
        {value}
        {unit && value !== '—' && (
          <small className="ml-0.5 font-body text-[11px] font-medium text-ws-text-muted">{unit}</small>
        )}
      </dd>
    </div>
  )
}

/** Ten small bars, as many lit as the effort; a quick read of how hard the session was. */
function EffortMeter({ effort }: { effort: number }) {
  return (
    <div className="flex items-center gap-3">
      <div role="img" aria-label={`Usaha ${effort} dari 10`} className="flex flex-1 gap-1">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < effort ? 'bg-ws-accent' : 'bg-ws-surface-subtle'}`} />
        ))}
      </div>
      <p className="shrink-0 text-[12px] font-semibold">
        {effort}/10 <span className="font-medium text-ws-text-muted">· {effortWord(effort)}</span>
      </p>
    </div>
  )
}

/** One activity as a card: a dark header with the distance as the headline, a strip of three numbers, then effort. */
function ActivityCard({ item }: { item: FeedActivity }) {
  const pace = formatPace(item.distance_m, item.duration_s, item.sport).replace(' /km', '')
  const effort = estimateEffort(item)
  const sport = sportOf(item.sport)
  const started = item.started_at ? new Date(item.started_at) : null
  const endedAt = started ? new Date(started.getTime() + (Number(item.duration_s) || 0) * 1000) : null
  return (
    <li className="overflow-hidden rounded-[24px] border border-ws-border bg-ws-surface shadow-card">
      <div className="relative overflow-hidden bg-ws-primary px-5 pt-5 pb-6 text-white sm:px-7 sm:pt-6 sm:pb-7">
        <svg
          viewBox="0 0 320 120"
          fill="none"
          aria-hidden="true"
          preserveAspectRatio="xMaxYMid slice"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-[70%] opacity-60"
        >
          <path d="M0 96c40-34 70 14 110-18s62-52 104-22 70 6 106-20" stroke="#647568" strokeWidth=".8" />
          <path d="M0 110c46-30 76 12 116-16s58-44 100-18 72 4 104-16" stroke="#647568" strokeWidth=".8" />
          <path
            d="M0 82c36-34 64 14 104-18s66-56 108-24 74 8 108-22"
            stroke="var(--color-ws-accent)"
            strokeWidth="1.4"
            opacity=".7"
          />
        </svg>
        <div className="relative flex items-center justify-between gap-3 text-[12px] font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
            <Icon name={sport.icon} className="size-4 text-ws-accent" />
            {sport.label}
          </span>
          <span className="text-white/65">{started ? `${day.format(started)} · ${clock.format(started)}` : '—'}</span>
        </div>
        <h3 className="relative mt-4 truncate text-[13px] font-semibold text-white/70">{item.name}</h3>
        <p className="relative mt-1 font-heading leading-none font-extrabold tracking-[-0.05em] tabular-nums">
          <span className="text-[56px] sm:text-[68px]">{km(item.distance_m)}</span>
          <span className="ml-1.5 text-[18px] font-bold text-ws-accent">km</span>
        </p>
      </div>

      <dl className="grid grid-cols-3 divide-x divide-ws-border">
        <Stat icon="activity" label="Pace" value={pace} unit="/km" />
        <Stat icon="clock" label="Waktu" value={formatClock(item.duration_s)} />
        <Stat icon="heart" label="Detak" value={item.avg_hr != null ? String(item.avg_hr) : '—'} unit="bpm" />
      </dl>

      {(effort != null || item.calories != null || item.recovery_h != null) && (
        <div className="grid gap-3.5 border-t border-ws-border px-5 py-4 sm:px-7">
          {effort != null && <EffortMeter effort={effort} />}
          {item.calories != null && (
            <p className="text-[12px] font-semibold text-ws-text-muted">
              <span className="rounded-full bg-ws-surface-subtle px-3 py-1">{item.calories} kkal</span>
            </p>
          )}
          {item.recovery_h != null && <Recovery hours={item.recovery_h} endedAt={endedAt} />}
        </div>
      )}
    </li>
  )
}

/** Strava-style feed: newest first, grouped under a month heading. */
export default function ActivityFeed({ activities }: { activities: FeedActivity[] }) {
  const groups: { month: string; items: FeedActivity[] }[] = []
  for (const item of activities) {
    const month = monthOf(item.started_at)
    const last = groups[groups.length - 1]
    if (last && last.month === month) last.items.push(item)
    else groups.push({ month, items: [item] })
  }
  return (
    <div className="grid gap-8">
      {groups.map(group => (
        <section key={group.month} aria-label={group.month}>
          <h2 className="mb-3 font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ws-text-muted capitalize">
            {group.month}
          </h2>
          <ul className="grid gap-3.5">
            {group.items.map(item => (
              <ActivityCard key={item.garmin_activity_id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
