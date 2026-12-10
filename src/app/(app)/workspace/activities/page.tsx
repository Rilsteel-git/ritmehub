import type { Metadata } from 'next'
import ActivityTable from '@/features/activities/components/ActivityTable'
import { listActivities } from '@/features/activities/queries'
import { ownerSession } from '@/features/auth/owner-session'
import { Card, EmptyState, Notice, PageIntro } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Aktivitas Garmin' }

/** Real activities from Supabase, filled by the Garmin sync. */
export default async function ActivitiesPage() {
  await requireWorkspace(routes.activities)
  const session = await ownerSession()
  const { data: activities, error } = session.ok
    ? await listActivities(session.supabase, session.user.id)
    : { data: null, error: null }

  return (
    <>
      <PageIntro
        eyebrow="GARMIN / AKTIVITAS ASLI"
        title="Aktivitasmu."
        description="Data muncul setelah Garmin terhubung dan sinkronisasi berhasil. Gunakan tombol Sinkronkan di bagian atas. Isi RPE (seberapa berat larinya terasa, 1 sampai 10) agar beban latihan lebih akurat."
      />
      {!session.ok ? (
        <Notice tone="error">{session.error.message}</Notice>
      ) : error ? (
        <Notice tone="error">Database belum siap. Jalankan migrasi SQL di Supabase.</Notice>
      ) : (
        <Card>
          {activities?.length ? (
            <ActivityTable activities={activities} editableRpe />
          ) : (
            <EmptyState title="Belum ada aktivitas tersimpan.">
              Hubungkan Garmin di Pengaturan, lalu tekan Sinkronkan.
            </EmptyState>
          )}
        </Card>
      )}
    </>
  )
}
