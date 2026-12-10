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
  /** The day this view is about, and how it relates to the real today: past days only report, future days only plan. */
  day: string
  mode: 'today' | 'past' | 'future'
  ready: ReadinessScore
  symptom: Symptom | null
  planned: PlannedSession | null
  advice: Adjusted | null
  recovery: Recovery | null
  ranToday: boolean
  /** Distance actually run on that day, in km. */
  ranKm: number
}

/**
 * The readiness estimate, check-in and session for one day. `today` is the real current day; `day` (default: today) is
 * the day shown. A past day is scored only from data up to that day; a future day has no readiness, only its plan.
 */
export function decideToday(input: {
  daily: DailyInput[]
  activities: (LoadInput & { started_at: string | null; distance_m?: number | string | null })[]
  checkins: CheckinDay[]
  plan: TrainingPlan | null
  today: string
  day?: string
}): TodayView {
  const { checkins, plan, today } = input
  const day = input.day ?? today
  const mode = day === today ? 'today' : day < today ? 'past' : 'future'
  const daily = input.daily.filter(d => d.day <= day)
  const activities = input.activities.filter(a => {
    const d = localDay(a.started_at)
    return d !== null && d <= day
  })
  const ready: ReadinessScore =
    mode === 'future' ? { score: null, reason: 'no-recent-data' } : readinessScore(daily, activities, day)
  const symptom = checkins.find(c => c.day === day)?.status ?? null
  const planned = plan?.weeks.flatMap(w => w.sessions).find(s => s.date === day) ?? null
  const onDay = activities.filter(a => localDay(a.started_at) === day)
  const ranToday = onDay.length > 0
  const ranKm = onDay.reduce((sum, a) => sum + (Number(a.distance_m) || 0), 0) / 1000
  const advice = mode === 'today' && planned ? adjustSession(planned, ready, ranToday, symptom) : null
  const recovery =
    mode === 'today' && planned
      ? recoveryEstimate(planned.kind, ready.score === null ? null : ready.band, symptom)
      : null
  return { day, mode, ready, symptom, planned, advice, recovery, ranToday, ranKm }
}
