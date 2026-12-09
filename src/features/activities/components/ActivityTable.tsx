import type { Activity } from '@/types/database'
import { formatDistance, formatDuration, formatHeartRate, formatStartedAt } from '../format'

export type ActivityTableRow = Pick<
  Activity,
  'garmin_activity_id' | 'name' | 'sport' | 'started_at' | 'distance_m' | 'duration_s' | 'avg_hr'
>

export default function ActivityTable({ activities }: { activities: ActivityTableRow[] }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: 30 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr>
            <th>Aktivitas</th>
            <th>Olahraga</th>
            <th>Waktu</th>
            <th>Jarak</th>
            <th>Durasi</th>
            <th>HR</th>
          </tr>
        </thead>
        <tbody>
          {activities.map(item => (
            <tr key={item.garmin_activity_id}>
              <td>{item.name}</td>
              <td>{item.sport || '—'}</td>
              <td>{formatStartedAt(item.started_at)}</td>
              <td>{formatDistance(item.distance_m)}</td>
              <td>{formatDuration(item.duration_s)}</td>
              <td>{formatHeartRate(item.avg_hr)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
