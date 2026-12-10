import ActivityTable from '@/features/activities/components/ActivityTable'
import SyncButton from '@/features/activities/components/SyncButton'
import { listActivities } from '@/features/activities/queries'
import { redirect } from 'next/navigation'
import { appRedirect, ownerSession } from '@/features/auth/owner-session'

export const dynamic = 'force-dynamic'

export default async function ActivitiesPage() {
  const target = await appRedirect('/activities')
  if (target) redirect(target)
  const session = await ownerSession()
  const { data: activities, error } = session.ok
    ? await listActivities(session.supabase, session.user.id)
    : { data: null, error: null }
  return (
    <main style={{ maxWidth: 1050, margin: '0 auto', padding: '40px 24px', color: '#161c1a', fontFamily: 'system-ui' }}>
      <a href="/workspace#history">← Kembali ke Ritme</a>
      <p style={{ marginTop: 45, letterSpacing: 2, color: '#4c6d60', fontSize: 12 }}>GARMIN / AKTIVITAS ASLI</p>
      <h1 style={{ fontSize: 'clamp(36px,6vw,68px)', margin: '12px 0' }}>Aktivitasmu.</h1>
      {!session.ok ? (
        <p>
          {session.error.message} <a href="/login">Masuk</a> atau lengkapi konfigurasi di README.
        </p>
      ) : (
        <>
          <p>Data hanya muncul setelah Garmin terhubung dan sinkronisasi berhasil.</p>
          <SyncButton />
          {error ? (
            <p>Database belum siap. Jalankan migrasi SQL di Supabase.</p>
          ) : !activities?.length ? (
            <p>Belum ada aktivitas tersimpan.</p>
          ) : (
            <ActivityTable activities={activities} />
          )}
        </>
      )}
      <style>{`th,td{border-bottom:1px solid #d8ded8;padding:14px 12px;white-space:nowrap}th{font-size:12px;color:#5c6661}a{color:#4c6d60}`}</style>
    </main>
  )
}
