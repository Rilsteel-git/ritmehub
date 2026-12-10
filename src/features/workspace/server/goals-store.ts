import 'server-only'
import { ownerSession } from '@/features/auth/owner-session'
import type { SupabaseServerClient } from '@/lib/supabase/server'
import type { AiPlanRecord, Goal } from '@/types/database'
import type { DemoProfile, TargetInput } from '../demo'
import { finishToSeconds, NO_EVENT_TITLE, secondsToFinish } from '../targets'
import { readDemoState } from './demo-store'

const COLUMNS = 'id,user_id,title,event_date,sport,created_at,target_finish_s,available_days,status,ai_plan,event_name'

/** All saved targets, newest first. The active one is the current target; the rest are the event history. */
export async function listGoals(supabase: SupabaseServerClient, userId: string): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) {
    console.error('Goals lookup failed:', error.message)
    return []
  }
  return data ?? []
}

/** Saves a new target: the previous active one moves to the history, so nothing is overwritten. */
export async function saveGoal(supabase: SupabaseServerClient, userId: string, input: TargetInput) {
  const row = {
    user_id: userId,
    title: input.goal || NO_EVENT_TITLE,
    event_name: input.eventName || null,
    event_date: input.event || null,
    sport: 'running',
    target_finish_s: finishToSeconds(input.finish),
    available_days: input.available ? Number(input.available) : null,
    status: 'active' as const,
  }
  const archived = await supabase
    .from('goals')
    .update({ status: 'archived' })
    .eq('user_id', userId)
    .eq('status', 'active')
    .select('id')
  if (archived.error) throw new Error('Archiving the previous target failed')
  const inserted = await supabase.from('goals').insert(row).select('id').single()
  if (inserted.error) {
    // Put the previous target back so a failed save never leaves the user without one.
    const previous = archived.data?.[0]?.id
    if (previous) await supabase.from('goals').update({ status: 'active' }).eq('id', previous)
    throw new Error('Saving the target failed')
  }
  return inserted.data.id
}

/** Keeps the AI's plan with the target it was written for. */
export async function saveAiPlan(supabase: SupabaseServerClient, goalId: string, plan: AiPlanRecord) {
  const { error } = await supabase.from('goals').update({ ai_plan: plan }).eq('id', goalId)
  if (error) throw new Error('Saving the AI plan failed')
}

/** Edits a saved target in place. Its AI plan is dropped, because it was written for the old values. */
export async function updateGoal(supabase: SupabaseServerClient, userId: string, id: string, input: TargetInput) {
  const { data, error } = await supabase
    .from('goals')
    .update({
      title: input.goal || NO_EVENT_TITLE,
      event_name: input.eventName || null,
      event_date: input.event || null,
      target_finish_s: finishToSeconds(input.finish),
      available_days: input.available ? Number(input.available) : null,
      ai_plan: null,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('id,status')
    .maybeSingle()
  if (error || !data) throw new Error('Updating the target failed')
  return data
}

/** Permanently deletes one saved target of this user. */
export async function deleteGoal(supabase: SupabaseServerClient, userId: string, id: string) {
  const { error } = await supabase.from('goals').delete().eq('id', id).eq('user_id', userId)
  if (error) throw new Error('Deleting the target failed')
}

/** The form values of a saved target. */
export function goalToProfile(base: DemoProfile, goal: Goal): DemoProfile {
  return {
    ...base,
    goal: goal.title === NO_EVENT_TITLE ? '' : goal.title,
    eventName: goal.event_name ?? '',
    event: goal.event_date ?? '',
    finish: secondsToFinish(goal.target_finish_s),
    available: goal.available_days ? String(goal.available_days) : '',
  }
}

export type Targets = { profile: DemoProfile; goals: Goal[]; active: Goal | null }

/** Current target (for forms and the plan) plus the saved history. Falls back to an empty target, never an invented one. */
export async function readTargets(): Promise<Targets> {
  const base = (await readDemoState()).profile
  const empty: DemoProfile = { ...base, goal: '', eventName: '', event: '', finish: '', available: '' }
  const session = await ownerSession()
  if (!session.ok) return { profile: empty, goals: [], active: null }
  const goals = await listGoals(session.supabase, session.user.id)
  const active = goals.find(g => g.status === 'active') ?? null
  if (!active) return { profile: empty, goals, active: null }
  return {
    profile: goalToProfile(base, active),
    goals,
    active,
  }
}
