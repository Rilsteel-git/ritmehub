import type { Metadata } from 'next'
import Link from 'next/link'
import ActivityFeed from '@/features/activities/components/ActivityFeed'
import { listActivities } from '@/features/activities/queries'
import { ownerSession } from '@/features/auth/owner-session'
import LoadChart from '@/features/workspace/components/LoadChart'
import { buttonClass, Card, EmptyState, Notice, PageIntro } from '@/features/workspace/components/ui'
import { routes } from '@/features/workspace/nav'
import { todayIso } from '@/features/workspace/plan'
import { weeklyLoad } from '@/features/workspace/readiness'
import { fmtPace } from '@/features/workspace/run-stats'
import { requireWorkspace } from '@/features/workspace/server/guard'

export const metadata: Metadata = { title: 'Aktivitas' }

const PAGE = 20

/** Every activity, whichever watch or app it came from, as a feed with the last four weeks of load on top. */
export default async function ActivitiesPage({ searchParams }: PageProps<'/workspace/activities'>) {
  await requireWorkspace(routes.activities)
  const { limit: rawLimit } = await searchParams
  const parsed = Number(Array.isArray(rawLimit) ? rawLimit[0] : rawLimit)
  const limit = Number.isInteger(parsed) && parsed >= PAGE && parsed <= 400 ? parsed : PAGE

  const session = await ownerSession()
  const { data: rows, error } = session.ok
    ? await listActivities(session.supabase, session.user.id, limit + 1)
    : { data: null, error: null }
  const activities = rows?.slice(0, limit) ?? []
  const more = (rows?.length ?? 0) > limit

  // The last four weeks, for the load chart and the summary line, whatever the feed shows.
  const today = todayIso()
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 29 * 86_400_000).toISOString().slice(0, 10)
  const recent = session.ok
    ? ((
        await session.supabase
          .from('activities')
          .select('started_at,duration_s,distance_m,rpe')
          .eq('user_id', session.user.id)
          .gte('started_at', `${since}T00:00:00+07:00`)
      ).data ?? [])
    : []
  const meters = recent.reduce((sum, item) => sum + (Number(item.distance_m) || 0), 0)
  const seconds = recent.reduce((sum, item) => sum + (Number(item.duration_s) || 0), 0)

  return (
    <>
      <PageIntro
        eyebrow="AKTIVITAS"
        title="Semua larimu, satu tempat."
        description="Aktivitas dari Garmin, Huawei, dan Strava, terbaru di atas. Isi RPE (seberapa berat terasa, 1 sampai 10) agar beban latihan lebih akurat."
      />
      {!session.ok ? (
        <Notice tone="error">{session.error.message}</Notice>
      ) : error ? (
        <Notice tone="error">Database belum siap. Jalankan migrasi SQL di Supabase.</Notice>
      ) : activities.length === 0 ? (
        <Card>
          <EmptyState title="Belum ada aktivitas tersimpan.">
            Hubungkan Garmin di Pengaturan, lalu tekan Sinkronkan.
          </EmptyState>
        </Card>
      ) : (
        <>
          <div className="mb-6">
            <LoadChart load={weeklyLoad(recent, today)} />
          </div>
          <p className="mb-6 text-[14px] text-ws-text-muted">
            30 hari terakhir:{' '}
            <strong className="text-ws-text">
              {recent.length} sesi · {(meters / 1000).toFixed(1).replace('.', ',')} km · pace{' '}
              {fmtPace(meters > 0 ? seconds / (meters / 1000) : null)} /km
            </strong>
          </p>
          <ActivityFeed activities={activities} />
          {more && (
            <div className="mt-8 text-center">
              <Link
                href={`${routes.activities}?limit=${limit + PAGE}`}
                scroll={false}
                className={buttonClass('secondary')}
              >
                Muat lebih banyak
              </Link>
            </div>
          )}
        </>
      )}
    </>
  )
}
