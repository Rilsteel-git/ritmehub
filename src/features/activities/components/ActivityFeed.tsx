import { Icon } from '@/features/workspace/components/ui'
import { formatClock, formatPace } from '../format'
import { RpeForm, type ActivityTableRow } from './RpeForm'

export type FeedActivity = ActivityTableRow & { calories?: number | null; recovery_h?: number | null; source?: string }

const SOURCE_LABEL: Record<string, string> = { garmin_personal: 'Garmin', huawei: 'Huawei', strava: 'Strava' }
const when = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' })
const km = (m: number | string | null) => (m != null ? (Number(m) / 1000).toFixed(2).replace('.', ',') : '—')

/** Month heading for a row, in the account's UTC+7 calendar. */
export const monthOf = (startedAt: string | null) =>
  startedAt ? monthName.format(new Date(startedAt)) : 'Tanpa tanggal'

function Figure({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12px] text-ws-text-muted">{label}</dt>
      <dd className="mt-1 font-heading text-[22px] leading-none font-extrabold tracking-[-0.03em] tabular-nums">
        {value}
        {unit && value !== '—' && (
          <small className="ml-1 font-body text-[12px] font-medium text-ws-text-muted">{unit}</small>
        )}
      </dd>
    </div>
  )
}

/** One activity as a card: who and when on top, the four numbers that matter, then what the watch said about recovery. */
function ActivityCard({ item }: { item: FeedActivity }) {
  const pace = formatPace(item.distance_m, item.duration_s, item.sport).replace(' /km', '')
  const isRun = !item.sport || /run/i.test(item.sport)
  return (
    <li className="rounded-[20px] border border-ws-border bg-ws-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ws-surface-subtle text-ws-green">
          <Icon name={isRun ? 'activity' : 'route'} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-[18px] leading-tight font-extrabold tracking-[-0.02em]">
            {item.name}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-ws-text-muted">
            <span>{item.started_at ? when.format(new Date(item.started_at)) : '—'}</span>
            {item.source && SOURCE_LABEL[item.source] && (
              <span className="rounded-md border border-ws-border px-1.5 py-px text-[11px] font-semibold">
                {SOURCE_LABEL[item.source]}
              </span>
            )}
          </p>
        </div>
        {item.sport && (
          <span className="hidden text-[12px] font-semibold text-ws-text-muted sm:block">{item.sport}</span>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
        <Figure label="Jarak" value={km(item.distance_m)} unit="km" />
        <Figure label="Pace" value={pace} unit="/km" />
        <Figure label="Waktu" value={formatClock(item.duration_s)} />
        <Figure label="Detak jantung" value={item.avg_hr != null ? String(item.avg_hr) : '—'} unit="bpm" />
      </dl>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ws-border pt-4">
        <p className="text-[13px] text-ws-text-muted">
          {item.calories != null && <span>{item.calories} kkal</span>}
          {item.calories != null && item.recovery_h != null && <span aria-hidden="true"> · </span>}
          {item.recovery_h != null && <span>Pulih ±{item.recovery_h} jam</span>}
        </p>
        <label className="flex items-center gap-2 text-[13px] font-semibold">
          RPE
          <RpeForm id={item.garmin_activity_id} value={item.rpe} />
        </label>
      </div>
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
