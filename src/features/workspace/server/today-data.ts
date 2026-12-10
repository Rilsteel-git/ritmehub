import 'server-only'
import { ownerSession } from '@/features/auth/owner-session'
import { isSupabaseConfigured } from '@/lib/env/public'
import { currentPlan, decideToday } from '../today'
import { baselineFrom } from '../training-plan'
import { listCheckins } from './checkins'
import { readTargets } from './goals-store'
import { loadPlanData, planForGoal } from './plan-data'

/** Today's decision for the Today page, from the same inputs and the same code as the plan page. Null without Garmin. */
export async function loadTodayPanel(today: string, day = today) {
  if (!isSupabaseConfigured()) return null
  const session = await ownerSession()
  if (!session.ok) return null
  const [data, { active }] = await Promise.all([loadPlanData(session, today), readTargets()])
  if (!data.connected) return null
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 7 * 86_400_000).toISOString().slice(0, 10)
  const checkins = await listCheckins(session.supabase, session.user.id, since)
  const rule = active ? planForGoal(active, today, baselineFrom(data.activities, today)) : null
  const plan = currentPlan(rule, active?.ai_plan ?? null, checkins, today)
  return {
    dateLabel: new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${day}T00:00:00Z`)),
    view: decideToday({ daily: data.daily, activities: data.activities, checkins, plan, today, day }),
    paces: plan?.paces ?? null,
  }
}
