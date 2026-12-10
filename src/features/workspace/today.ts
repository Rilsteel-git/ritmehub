/*
 * One place that decides "what about today": the readiness estimate, the symptom check-in, today's planned session and
 * what to do with it. The plan page and the Today page both read this, so the decision is never computed twice.
 */
import type { AiPlanRecord } from '../../types/database.ts'
import { applyAiPlan } from './ai-plan.ts'
import { localDay } from './plan.ts'
import {
  adjustSession,
  readinessScore,
  type Adjusted,
  type DailyInput,
  type LoadInput,
  type ReadinessScore,
  type Symptom,
} from './readiness.ts'
import { recoveryEstimate, type Recovery } from './session-info.ts'
import { returnFromIllness, type PlannedSession, type TrainingPlan } from './training-plan.ts'

export type CheckinDay = { day: string; status: Symptom }

/** Days since the last fever or sickness check-in (0 = today), or null when there is none. */
export function daysSinceSick(checkins: CheckinDay[], today: string): number | null {
  const sick = checkins.find(c => c.status === 'demam' || c.status === 'sakit')
  if (!sick) return null
  return Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${sick.day}T00:00:00Z`)) / 86_400_000)
}

/** The plan to show: the rule-based plan, nudged by the AI when it wrote one, restarted lower after sickness. */
export function currentPlan(
  rule: TrainingPlan | null,
  ai: AiPlanRecord | null,
  checkins: CheckinDay[],
  today: string,
): TrainingPlan | null {
  return rule ? returnFromIllness(applyAiPlan(rule, ai), daysSinceSick(checkins, today), today) : null
}

export type TodayView = {
  ready: ReadinessScore
  symptom: Symptom | null
  planned: PlannedSession | null
  advice: Adjusted | null
  recovery: Recovery | null
  ranToday: boolean
}

export function decideToday(input: {
  daily: DailyInput[]
  activities: (LoadInput & { started_at: string | null })[]
  checkins: CheckinDay[]
  plan: TrainingPlan | null
  today: string
}): TodayView {
  const { daily, activities, checkins, plan, today } = input
  const ready = readinessScore(daily, activities, today)
  const symptom = checkins.find(c => c.day === today)?.status ?? null
  const planned = plan?.weeks[0]?.sessions.find(s => s.date === today) ?? null
  const ranToday = activities.some(a => localDay(a.started_at) === today)
  const advice = planned ? adjustSession(planned, ready, ranToday, symptom) : null
  const recovery = planned ? recoveryEstimate(planned.kind, ready.score === null ? null : ready.band, symptom) : null
  return { ready, symptom, planned, advice, recovery, ranToday }
}
