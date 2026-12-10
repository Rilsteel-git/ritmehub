import type { Activity } from '@/types/database'
import { table } from '@/features/workspace/components/ui'
import { formatDistance, formatDuration, formatHeartRate, formatStartedAt } from '../format'

export type ActivityTableRow = Pick<
  Activity,
  'garmin_activity_id' | 'name' | 'sport' | 'started_at' | 'distance_m' | 'duration_s' | 'avg_hr'
>

export default function ActivityTable({ activities }: { activities: ActivityTableRow[] }) {
  return (
    <div className={`${table.wrap} !mt-0`}>
      <table className={table.table}>
        <thead>
          <tr>
            {['Aktivitas', 'Olahraga', 'Waktu', 'Jarak', 'Durasi', 'HR'].map(head => (
              <th key={head} scope="col" className={table.th}>
                {head}
              </th>
            ))}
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
              <td className={table.td}>{formatHeartRate(item.avg_hr)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
