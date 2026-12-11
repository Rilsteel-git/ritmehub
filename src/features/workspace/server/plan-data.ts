import 'server-only'
import { ownerSession } from '@/features/auth/owner-session'
import { readAiKey } from '@/features/ai/key-store'
import { isGarminConnected } from '@/features/garmin/connection'
import { lastSyncedAt, listDaily } from '@/features/garmin/state'
import type { Goal } from '@/types/database'
import { wellnessSummary } from '../ai-plan'
import { secondsToFinish } from '../targets'
import { baselineFrom, buildPlan, type Baseline } from '../training-plan'
import { generateAiPlan } from './ai-planner'
import { saveAiPlan } from './goals-store'

type OwnerOk = Extract<Awaited<ReturnType<typeof ownerSession>>, { ok: true }>

export type ActivityRow = {
  garmin_activity_id: string
  name: string | null
  sport: string | null
  started_at: string | null
  distance_m: number | string | null
  duration_s: number | string | null
  rpe: number | null
  aerobic_stress: number | null
}

/** Garmin side of the plan: connection, last sync, wellness days and the last five weeks of activities. */
export async function loadPlanData(session: OwnerOk, today: string) {
  if (!(await isGarminConnected(session.supabase, session.user.id)))
    return {
      connected: false,
      lastSync: null as string | null,
      daily: [] as Awaited<ReturnType<typeof listDaily>>,
      activities: [] as ActivityRow[],
    }
  const since = new Date(Date.parse(`${today}T00:00:00Z`) - 35 * 86_400_000).toISOString().slice(0, 10)
  const [rows, daily, lastSync] = await Promise.all([
    session.supabase
      .from('activities')
      .select('garmin_activity_id,name,sport,started_at,distance_m,duration_s,rpe,aerobic_stress')
      .eq('user_id', session.user.id)
      .gte('started_at', `${since}T00:00:00+07:00`)
      .order('started_at', { ascending: false }),
    listDaily(session.supabase, session.user.id, 35),
    lastSyncedAt(session.supabase, session.user.id),
  ])
  return { connected: true, lastSync, daily, activities: (rows.data ?? []) as ActivityRow[] }
}

export function planForGoal(goal: Goal, today: string, baseline: Baseline) {
  if (!goal.available_days) return null
  return buildPlan({
    goal: goal.title,
    eventDate: goal.event_date,
    targetFinishS: goal.target_finish_s,
    availableDays: goal.available_days,
    today,
    baseline,
  })
}

export type AiRefresh = 'ok' | 'no-plan' | 'no-key' | 'key-rejected' | 'unavailable' | 'unusable'

/** Has the AI refine the plan of this target and keeps the answer. Never throws; the rule-based plan stays either way. */
export async function refreshAiPlan(session: OwnerOk, goal: Goal, today: string): Promise<AiRefresh> {
  try {
    const key = await readAiKey(session.supabase)
    if (!key) return 'no-key'
    const data = await loadPlanData(session, today)
    const baseline = baselineFrom(data.activities, today)
    const plan = planForGoal(goal, today, baseline)
    if (!plan) return 'no-plan'
    const result = await generateAiPlan(key, plan, {
      goal: goal.title,
      targetFinish: secondsToFinish(goal.target_finish_s),
      availableDays: goal.available_days ?? 0,
      baseline,
      wellness: wellnessSummary(data.daily),
    })
    if (!result.ok) return result.reason
    await saveAiPlan(session.supabase, goal.id, result.record)
    return 'ok'
  } catch (error) {
    console.error('AI refresh failed:', error instanceof Error ? error.name : 'Unknown error')
    return 'unavailable'
  }
}
