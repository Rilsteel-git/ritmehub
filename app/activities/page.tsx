import SyncButton from '@/components/SyncButton'
import { ownerSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function ActivitiesPage() {
  const session = await ownerSession()
  const unavailable = 'error' in session
  const { data: activities, error } = unavailable
    ? { data: null, error: null }
    : await session.supabase.from('activities')
        .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr')
        .eq('user_id', session.user.id).order('started_at', { ascending: false }).limit(100)
  return <main style={{ maxWidth: 1050, margin: '0 auto', padding: '40px 24px', color: '#161c1a', fontFamily: 'system-ui' }}>
    <a href="/workspace#history">← Kembali ke Ritme</a>
    <p style={{ marginTop: 45, letterSpacing: 2, color: '#4c6d60', fontSize: 12 }}>GARMIN / AKTIVITAS ASLI</p>
    <h1 style={{ fontSize: 'clamp(36px,6vw,68px)', margin: '12px 0' }}>Aktivitasmu.</h1>
    {unavailable ? <p>{session.error} <a href="/login">Masuk</a> atau lengkapi konfigurasi di README.</p> : <>
      <p>Data hanya muncul setelah Garmin terhubung dan sinkronisasi berhasil.</p>
      <SyncButton />
      {error ? <p>Database belum siap. Jalankan migrasi SQL di Supabase.</p> : !activities?.length ? <p>Belum ada aktivitas tersimpan.</p> :
        <div style={{ overflowX: 'auto', marginTop: 30 }}><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead><tr><th>Aktivitas</th><th>Olahraga</th><th>Waktu</th><th>Jarak</th><th>Durasi</th><th>HR</th></tr></thead>
          <tbody>{activities.map(item => <tr key={item.garmin_activity_id}>
            <td>{item.name}</td><td>{item.sport || '—'}</td>
            <td>{item.started_at ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(item.started_at)) : '—'}</td>
            <td>{item.distance_m != null ? `${(Number(item.distance_m) / 1000).toFixed(2)} km` : '—'}</td>
            <td>{item.duration_s != null ? `${Math.round(Number(item.duration_s) / 60)} menit` : '—'}</td>
            <td>{item.avg_hr != null ? `${item.avg_hr} bpm` : '—'}</td>
          </tr>)}</tbody>
        </table></div>}
    </>}
    <style>{`th,td{border-bottom:1px solid #d8ded8;padding:14px 12px;white-space:nowrap}th{font-size:12px;color:#5c6661}a{color:#4c6d60}`}</style>
  </main>
}
