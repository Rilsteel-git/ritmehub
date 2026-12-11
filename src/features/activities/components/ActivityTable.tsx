import type { Activity } from '@/types/database'
import { saveRpeAction } from '@/features/workspace/server/actions'
import { table } from '@/features/workspace/components/ui'
import { formatDistance, formatDuration, formatHeartRate, formatPace, formatStartedAt } from '../format'

export type ActivityTableRow = Pick<
  Activity,
  'garmin_activity_id' | 'name' | 'sport' | 'started_at' | 'distance_m' | 'duration_s' | 'avg_hr'
> & { rpe?: number | null }

const RPE_LABEL: Record<number, string> = {
  1: 'sangat ringan',
  3: 'ringan',
  5: 'sedang',
  7: 'berat',
  9: 'sangat berat',
  10: 'maksimal',
}

/** One-field form: how hard did this run feel? The select submits with its own button, so it works without JS. */
function RpeForm({ id, value }: { id: string; value: number | null | undefined }) {
  return (
    <form action={saveRpeAction} className="flex items-center gap-1.5">
      <input type="hidden" name="activity" value={id} />
      <select
        name="rpe"
        defaultValue={value ?? ''}
        aria-label="RPE, seberapa berat terasa (1 sampai 10)"
        className="min-h-9 rounded-lg border border-ws-border bg-ws-surface px-2 text-[13px] font-semibold"
      >
        <option value="" disabled>
          —
        </option>
        {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
          <option key={n} value={n}>
            {n}
            {RPE_LABEL[n] ? ` · ${RPE_LABEL[n]}` : ''}
          </option>
        ))}
      </select>
      <button className="min-h-9 rounded-lg border border-ws-border px-2.5 text-[12px] font-semibold hover:bg-ws-surface-subtle">
        Simpan
      </button>
    </form>
  )
}

export default function ActivityTable({
  activities,
  editableRpe = false,
}: {
  activities: ActivityTableRow[]
  editableRpe?: boolean
}) {
  return (
    <div className={`${table.wrap} !mt-0`}>
      <table className={table.table}>
        <thead>
          <tr>
            {['Aktivitas', 'Olahraga', 'Waktu', 'Jarak', 'Durasi', 'Pace rata-rata', 'HR rata-rata', 'RPE'].map(
              head => (
                <th key={head} scope="col" className={table.th}>
                  {head}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {activities.map(item => (
            <tr key={item.garmin_activity_id}>
              <td className={`${table.td} font-semibold`}>{item.name}</td>
              <td className={table.td}>{item.sport || '—'}</td>
              <td className={table.td}>{formatStartedAt(item.started_at)}</td>
              <td className={table.td}>{formatDistance(item.distance_m)}</td>
              <td className={table.td}>{formatDuration(item.duration_s)}</td>
              <td className={table.td}>{formatPace(item.distance_m, item.duration_s, item.sport)}</td>
              <td className={table.td}>{formatHeartRate(item.avg_hr)}</td>
              <td className={table.td}>
                {editableRpe ? <RpeForm id={item.garmin_activity_id} value={item.rpe} /> : (item.rpe ?? '—')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
