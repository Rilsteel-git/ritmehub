import type { AiPlanRecord } from '../../types/database.ts'
import type { Baseline, TrainingPlan } from './training-plan.ts'

/*
 * The AI never writes the plan from scratch. The code builds the rule-based plan first; the AI only sees a short
 * summary of it, then suggests a small change per week (within AI_FACTOR), a note per week and a few tips. Everything
 * it returns is validated here, so a wrong or odd answer can only nudge the plan, never break its safety limits.
 */

export const AI_FACTOR = { min: 0.85, max: 1.1 } as const
const MAX_TEXT = { summary: 600, tip: 240, note: 200 }
const MAX_TIPS = 4

type DailyInput = {
  day: string
  sleep_seconds: number | null
  hrv_last_night: number | null
  resting_hr: number | null
  body_battery_high?: number | null
}
const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null)
const round = (n: number | null, digits = 0) => (n === null ? null : Math.round(n * 10 ** digits) / 10 ** digits)

/** Averages of the last seven synced days. Only these averages ever leave the app, never the daily rows. */
export function wellnessSummary(daily: DailyInput[]) {
  const recent = [...daily].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 7)
  const pick = (f: (d: DailyInput) => number | null) => recent.map(f).filter((v): v is number => v !== null)
  return {
    daysWithData: recent.length,
    sleepHours: round(mean(pick(d => d.sleep_seconds)) === null ? null : mean(pick(d => d.sleep_seconds))! / 3600, 1),
    hrv: round(mean(pick(d => d.hrv_last_night))),
    restingHr: round(mean(pick(d => d.resting_hr))),
    bodyBatteryPeak: round(mean(pick(d => d.body_battery_high ?? null))),
  }
}

/** The summary the AI sees. No dates, names, activity titles or daily rows: weeks are numbered from 1. */
export function planSummary(
  plan: TrainingPlan,
  input: {
    goal: string
    targetFinish: string
    availableDays: number
    baseline: Baseline
    wellness: ReturnType<typeof wellnessSummary>
  },
) {
  return {
    goal: input.goal,
    targetFinish: input.targetFinish || null,
    trainingDaysPerWeek: input.availableDays,
    weeksUntilEvent: plan.totalWeeks,
    recentWeeklyKm: round(input.baseline.weeklyKm, 1),
    recentPaceSecPerKm: round(input.baseline.paceSPerKm),
    wellnessLast7Days: input.wellness,
    knownWarnings: plan.warnings,
    paceSecPerKm: { easy: plan.paces.easy, long: plan.paces.long, race: plan.paces.race },
    weeks: plan.weeks.map((w, i) => ({
      week: i + 1,
      phase: w.phase,
      km: w.km,
      longRunKm: w.sessions.find(s => s.kind === 'long' || s.kind === 'race')?.km ?? null,
      sessions: w.sessions.length,
    })),
  }
}

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''

/** Turns the raw AI answer into a safe record, or null when it is unusable. Week numbers map back to week starts. */
export function sanitizeAiOutput(
  raw: unknown,
  starts: string[],
): Pick<AiPlanRecord, 'summary' | 'advice' | 'weeks'> | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Record<string, unknown>
  const summary = clean(data.summary, MAX_TEXT.summary)
  if (!summary) return null
  const advice = (Array.isArray(data.advice) ? data.advice : [])
    .map(tip => clean(tip, MAX_TEXT.tip))
    .filter(Boolean)
    .slice(0, MAX_TIPS)
  const seen = new Set<string>()
  const weeks: AiPlanRecord['weeks'] = []
  for (const item of Array.isArray(data.weeks) ? data.weeks : []) {
    if (!item || typeof item !== 'object') continue
    const { week, factor, note } = item as Record<string, unknown>
    if (typeof week !== 'number' || !Number.isInteger(week) || week < 1 || week > starts.length) continue
    const start = starts[week - 1]
    if (seen.has(start)) continue
    const f = typeof factor === 'number' && Number.isFinite(factor) ? factor : 1
    seen.add(start)
    weeks.push({
      start,
      factor: Math.round(Math.min(AI_FACTOR.max, Math.max(AI_FACTOR.min, f)) * 100) / 100,
      note: clean(note, MAX_TEXT.note),
    })
  }
  return { summary, advice, weeks }
}

const half = (n: number) => Math.round(n * 2) / 2

/**
 * Applies the AI's weekly nudges to the rule-based plan. Taper and race weeks only get the note, never new distances,
 * and the race itself never changes. Sessions scale together, so the long run stays the longest of the week.
 */
export function applyAiPlan(plan: TrainingPlan, ai: AiPlanRecord | null): TrainingPlan {
  if (!ai) return plan
  const byStart = new Map(ai.weeks.map(w => [w.start, w]))
  return {
    ...plan,
    weeks: plan.weeks.map(week => {
      const change = byStart.get(week.start)
      if (!change) return week
      const note = change.note || undefined
      if (week.phase === 'taper' || week.phase === 'race' || change.factor === 1) return { ...week, note }
      const sessions = week.sessions.map(s =>
        s.kind === 'race' ? s : { ...s, km: Math.max(1, half(s.km * change.factor)) },
      )
      return { ...week, sessions, km: sessions.reduce((sum, s) => sum + s.km, 0), note }
    }),
  }
}
