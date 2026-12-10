import type { Metadata } from 'next'
import { listActivities } from '@/features/activities/queries'
import { weekStart } from '@/features/activities/week'
import { garminState, listDaily } from '@/features/garmin/state'
import LiveDashboard from '@/features/workspace/components/LiveDashboard'
import LegacyHashRedirect from '@/features/workspace/components/LegacyHashRedirect'
import { routes } from '@/features/workspace/nav'
import ReadinessPanel from '@/features/workspace/components/ReadinessPanel'
import { todayIso } from '@/features/workspace/plan'
import { requireWorkspace } from '@/features/workspace/server/guard'
import { loadTodayPanel } from '@/features/workspace/server/today-data'

export const metadata: Metadata = { title: 'Hari ini' }

export default async function DashboardPage() {
  await requireWorkspace(routes.dashboard)
  const garmin = await garminState()
  // Before Garmin is connected every block shows its empty state; nothing is made up.
  if (!garmin.connected) {
    return (
      <>
        <LegacyHashRedirect />
        <LiveDashboard daily={[]} recent={[]} thisWeek={[]} />
      </>
    )
  }
  const monday = weekStart(new Date())
  const [panel, daily, recent, thisWeek] = await Promise.all([
    loadTodayPanel(todayIso()),
    listDaily(garmin.supabase, garmin.userId),
    listActivities(garmin.supabase, garmin.userId, 3),
    garmin.supabase
      .from('activities')
      .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,avg_hr')
      .eq('user_id', garmin.userId)
      .gte('started_at', `${monday}T00:00:00+07:00`)
      .order('started_at', { ascending: false }),
  ])
  return (
    <>
      <LegacyHashRedirect />
      <LiveDashboard
        daily={daily}
        recent={recent.data ?? []}
        thisWeek={thisWeek.data ?? []}
        top={
          panel && (
            <ReadinessPanel view={panel.view} paces={panel.paces} back={routes.dashboard} dateLabel={panel.dateLabel} />
          )
        }
      />
    </>
  )
}
