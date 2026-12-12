/*
 * Ritme MCP server. Every tool returns a summary of the owner's own data: no raw Garmin payload and no keys. Reads are
 * always allowed; the three write tools (check-in, set/update target) only work with a token registered with
 * can_write. The data comes from token-checked database functions; `call` is injected so tests can run without a
 * database.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as z from 'zod'
import { finishToSeconds } from '../src/features/workspace/targets.ts'
import { adjustSession, readinessScore, type DailyInput, type Symptom } from '../src/features/workspace/readiness.ts'
import {
  baselineFrom,
  buildPlan,
  formatPaceRange,
  returnFromIllness,
  type PaceRange,
} from '../src/features/workspace/training-plan.ts'

export type Call = (
  fn:
    | 'mcp_daily'
    | 'mcp_activities'
    | 'mcp_goals'
    | 'mcp_checkins'
    | 'mcp_save_checkin'
    | 'mcp_save_goal'
    | 'mcp_update_goal'
    | 'mcp_import_activities',
  args: Record<string, unknown>,
) => Promise<unknown[]>

type Daily = DailyInput & { steps: number | null; deep_seconds: number | null; hrv_status: string | null } & Record<
    string,
    unknown
  >
type Activity = {
  started_at: string | null
  sport: string | null
  name: string | null
  distance_m: number | string | null
  duration_s: number | string | null
  avg_hr: number | null
}
type GoalRow = {
  title: string
  event_name: string | null
  event_date: string | null
  target_finish_s: number | null
  available_days: number | null
  status: string
}

/** Today in Jakarta time (UTC+7), YYYY-MM-DD. */
export const jakartaToday = (now = new Date()) => new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10)

type Checkin = { day: string; status: Symptom }
/** Days since the last fever or sickness check-in, or null. */
const daysSinceSick = (checkins: Checkin[], today: string) => {
  const sick = checkins.find(c => c.status === 'demam' || c.status === 'sakit')
  return sick ? Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${sick.day}T00:00:00Z`)) / 86_400_000) : null
}
const hours = (s: number | null) => (s === null ? null : Math.round((s / 3600) * 10) / 10)
const paceText = (range: PaceRange | null) => (range ? `${formatPaceRange(range)} /km` : null)
const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }] })
const NOT_GARMIN =
  'Perkiraan Ritme dari data yang tersinkron. Bukan skor Training Readiness Garmin dan bukan saran medis.'

export function createRitmeServer(call: Call, now: () => Date = () => new Date()): McpServer {
  const server = new McpServer({ name: 'ritme', version: '1.0.0' })
  const readOnly = { readOnlyHint: true, openWorldHint: false }
  const writes = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  const finish = z
    .string()
    .regex(/^\d{1,2}:[0-5]\d:[0-5]\d$/)
    .refine(v => finishToSeconds(v) !== null, 'Finish time must be above zero')
  const rows = async <T>(fn: Parameters<Call>[0], args: Record<string, unknown> = {}) => (await call(fn, args)) as T[]

  server.registerTool(
    'ritme_wellness',
    {
      description:
        'Daily Garmin wellness summaries (sleep hours, resting HR, HRV, stress, Body Battery, steps), newest first. Read only.',
      inputSchema: { days: z.number().int().min(1).max(60).default(14).describe('How many recent days') },
      annotations: readOnly,
    },
    async ({ days }) => {
      const daily = await rows<Daily>('mcp_daily', { p_days: days })
      return text({
        days: daily.map(d => ({
          day: d.day,
          sleepHours: hours(d.sleep_seconds),
          deepSleepHours: hours(d.deep_seconds),
          restingHr: d.resting_hr,
          hrvLastNight: d.hrv_last_night,
          hrvStatus: d.hrv_status,
          stress: d.stress_level,
          bodyBatteryHigh: d.body_battery_high ?? null,
          bodyBatteryLow: d.body_battery_low ?? null,
          steps: d.steps,
        })),
      })
    },
  )

  server.registerTool(
    'ritme_activities',
    {
      description:
        'Recent activities (sport, distance in km, duration in minutes, average HR), newest first. Read only.',
      inputSchema: { days: z.number().int().min(1).max(90).default(28).describe('How many recent days') },
      annotations: readOnly,
    },
    async ({ days }) => {
      const list = await rows<Activity>('mcp_activities', { p_days: days })
      return text({
        activities: list.map(a => ({
          startedAt: a.started_at,
          sport: a.sport,
          name: a.name,
          km: Math.round((Number(a.distance_m) / 1000) * 100) / 100,
          minutes: Math.round(Number(a.duration_s) / 60),
          avgHr: a.avg_hr,
        })),
      })
    },
  )

  server.registerTool(
    'ritme_today',
    {
      description:
        "Ritme's readiness estimate (0 to 100, with its components) and how today's planned session should be adjusted. Read only.",
      inputSchema: {},
      annotations: readOnly,
    },
    async () => {
      const today = jakartaToday(now())
      const [daily, activities, goals, checkins] = await Promise.all([
        rows<Daily>('mcp_daily', { p_days: 35 }),
        rows<Activity>('mcp_activities', { p_days: 35 }),
        rows<GoalRow>('mcp_goals'),
        rows<Checkin>('mcp_checkins', { p_days: 7 }),
      ])
      const symptom = checkins.find(c => c.day === today)?.status ?? null
      const readiness = readinessScore(daily, activities, today)
      const active = goals.find(g => g.status === 'active')
      const plan = active?.available_days
        ? buildPlan({
            goal: active.title,
            eventDate: active.event_date,
            targetFinishS: active.target_finish_s,
            availableDays: active.available_days,
            today,
            baseline: baselineFrom(
              activities.map(a => ({ ...a, sport: a.sport })),
              today,
            ),
          })
        : null
      const planned =
        (plan ? returnFromIllness(plan, daysSinceSick(checkins, today), today) : null)?.weeks[0]?.sessions.find(
          s => s.date === today,
        ) ?? null
      const ranToday = activities.some(a => a.started_at && jakartaToday(new Date(a.started_at)) === today)
      const advice = planned ? adjustSession(planned, readiness, ranToday, symptom) : null
      return text({
        today,
        symptomCheckin: symptom,
        readiness:
          readiness.score === null
            ? { score: null, reason: readiness.reason }
            : {
                score: readiness.score,
                band: readiness.band,
                limitedData: readiness.limited,
                conflictingData: readiness.conflicts,
                components: readiness.components.map(c => ({
                  name: c.label,
                  score: Math.round(c.score),
                  value: c.value,
                  detail: c.detail,
                })),
              },
        plannedSession: planned && { kind: planned.kind, km: planned.km, pace: paceText(planned.pace) },
        suggestion: advice && { kind: advice.kind, km: advice.km, changed: advice.changed, note: advice.note },
        note: NOT_GARMIN,
      })
    },
  )

  server.registerTool(
    'ritme_plan',
    {
      description: "The active target and the next weeks of Ritme's rule-based training plan, with paces. Read only.",
      inputSchema: { weeks: z.number().int().min(1).max(8).default(4).describe('How many weeks to list') },
      annotations: readOnly,
    },
    async ({ weeks }) => {
      const today = jakartaToday(now())
      const [activities, goals, checkins] = await Promise.all([
        rows<Activity>('mcp_activities', { p_days: 35 }),
        rows<GoalRow>('mcp_goals'),
        rows<Checkin>('mcp_checkins', { p_days: 7 }),
      ])
      const active = goals.find(g => g.status === 'active')
      if (!active) return text({ target: null, note: 'Belum ada target aktif.' })
      const built = active.available_days
        ? buildPlan({
            goal: active.title,
            eventDate: active.event_date,
            targetFinishS: active.target_finish_s,
            availableDays: active.available_days,
            today,
            baseline: baselineFrom(activities, today),
          })
        : null
      const plan = built ? returnFromIllness(built, daysSinceSick(checkins, today), today) : null
      return text({
        target: {
          goal: active.title,
          eventName: active.event_name,
          eventDate: active.event_date,
          targetFinishSeconds: active.target_finish_s,
          trainingDaysPerWeek: active.available_days,
        },
        paces: plan && {
          easy: paceText(plan.paces.easy),
          long: paceText(plan.paces.long),
          // The quality session runs at the target-event pace, not at a threshold pace.
          targetEventPace: paceText(plan.paces.tempo),
        },
        weeks: plan?.weeks.slice(0, weeks).map(w => ({
          start: w.start,
          phase: w.phase,
          km: w.km,
          sessions: w.sessions.map(s => ({ date: s.date, kind: s.kind, km: s.km, pace: paceText(s.pace) })),
        })),
        warnings: plan?.warnings ?? [],
      })
    },
  )

  server.registerTool(
    'ritme_save_checkin',
    {
      description:
        "Saves the owner's symptom check-in for a day (sehat, lemas, demam, sakit); replaces that day's check-in. Needs a write token.",
      inputSchema: {
        status: z.enum(['sehat', 'lemas', 'demam', 'sakit']),
        day: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('YYYY-MM-DD, defaults to today (Jakarta). Up to 30 days back.'),
      },
      annotations: writes,
    },
    async ({ status, day }) => {
      const saved = await rows<{ day: string; status: string }>('mcp_save_checkin', {
        p_day: day ?? jakartaToday(now()),
        p_status: status,
      })
      return text({ saved: saved[0] ?? null })
    },
  )

  const targetOut = (g: Record<string, unknown> | undefined) =>
    g && {
      goal: g.title,
      eventName: g.event_name,
      eventDate: g.event_date,
      targetFinishSeconds: g.target_finish_s,
      trainingDaysPerWeek: g.available_days,
      status: g.status,
    }
  const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

  server.registerTool(
    'ritme_set_target',
    {
      description:
        'Creates a new active target. The previous active target is archived into the history, not deleted. Needs a write token.',
      inputSchema: {
        goal: z.enum(['5K', '10K', 'Half marathon', 'Marathon']),
        eventName: z.string().max(80).optional(),
        eventDate: date.optional().describe('YYYY-MM-DD'),
        finish: finish.optional().describe('Target finish time, h:mm:ss'),
        trainingDaysPerWeek: z.number().int().min(2).max(6).optional(),
      },
      annotations: writes,
    },
    async ({ goal, eventName, eventDate, finish: time, trainingDaysPerWeek }) => {
      const out = await rows<Record<string, unknown>>('mcp_save_goal', {
        p_title: goal,
        p_event_name: eventName ?? null,
        p_event_date: eventDate ?? null,
        p_target_finish_s: time ? finishToSeconds(time) : null,
        p_available_days: trainingDaysPerWeek ?? null,
      })
      return text({ target: targetOut(out[0]) })
    },
  )

  server.registerTool(
    'ritme_update_target',
    {
      description:
        'Changes fields of the active target; fields left out stay as they are. Its AI plan is dropped and rebuilt from the new values. Needs a write token.',
      inputSchema: {
        eventName: z.string().max(80).optional(),
        eventDate: date.optional().describe('YYYY-MM-DD'),
        finish: finish.optional().describe('Target finish time, h:mm:ss'),
        trainingDaysPerWeek: z.number().int().min(2).max(6).optional(),
      },
      annotations: { ...writes, idempotentHint: true },
    },
    async ({ eventName, eventDate, finish: time, trainingDaysPerWeek }) => {
      const out = await rows<Record<string, unknown>>('mcp_update_goal', {
        p_event_name: eventName ?? null,
        p_event_date: eventDate ?? null,
        p_target_finish_s: time ? finishToSeconds(time) : null,
        p_available_days: trainingDaysPerWeek ?? null,
      })
      return text({ target: targetOut(out[0]) })
    },
  )

  server.registerTool(
    'ritme_import_activities',
    {
      description:
        'Imports past activities (for example a Strava history) in batches of up to 500. Only adds: an activity already imported, or one that matches a Garmin activity, is skipped. Needs a write token.',
      inputSchema: {
        activities: z
          .array(
            z.object({
              id: z.string().min(1).max(64).describe('The activity id in the source app, e.g. the Strava id'),
              name: z.string().max(200).optional(),
              sport: z.string().max(40).optional().describe('For example Run, Ride, Walk'),
              startedAt: z.string().datetime({ offset: true }).describe('ISO 8601 start time with offset'),
              distanceM: z.number().min(0).max(1_000_000),
              durationS: z.number().min(0).max(1_000_000).describe('Moving time in seconds'),
              avgHr: z.number().int().min(30).max(250).optional(),
            }),
          )
          .min(1)
          .max(500),
      },
      annotations: writes,
    },
    async ({ activities }) => {
      const out = await rows<{ imported: number; skipped: number }>('mcp_import_activities', {
        p_items: activities.map(a => ({
          id: a.id,
          name: a.name ?? null,
          sport: a.sport ?? null,
          started_at: a.startedAt,
          distance_m: a.distanceM,
          duration_s: a.durationS,
          avg_hr: a.avgHr ?? null,
        })),
      })
      return text({ received: activities.length, imported: out[0]?.imported ?? 0, skipped: out[0]?.skipped ?? 0 })
    },
  )

  return server
}
