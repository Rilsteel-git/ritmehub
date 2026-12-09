import { formatDistance, formatDuration, formatHeartRate, formatStartedAt } from '../format'

export type ActivityTableRow = {
  garmin_activity_id: string
  name: string
  sport: string | null
  started_at: string | null
  distance_m: number | string | null
  duration_s: number | string | null
  avg_hr: number | null
}

export default function ActivityTable({ activities }: { activities: ActivityTableRow[] }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: 30 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr><th>Aktivitas</th><th>Olahraga</th><th>Waktu</th><th>Jarak</th><th>Durasi</th><th>HR</th></tr>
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
