/**
 * Supabase schema types, kept in sync with supabase/migrations by hand.
 * Once the project is linked, replace with `supabase gen types typescript`.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

/** What the AI wrote for a target: an explanation, tips and per-week adjustments to the rule-based plan. */
export type AiPlanRecord = {
  model: string
  generatedAt: string
  summary: string
  advice: string[]
  weeks: { start: string; factor: number; note: string }[]
}

type ActivityRow = {
  id: string
  user_id: string
  garmin_activity_id: string
  name: string
  sport: string | null
  started_at: string | null
  distance_m: number | null
  duration_s: number | null
  avg_hr: number | null
  rpe: number | null
  recovery_h: number | null
  aerobic_stress: number | null
  anaerobic_stress: number | null
  vo2max: number | null
  calories: number | null
  source: string
  raw_summary: Json
  synced_at: string
}

type GoalRow = {
  id: string
  user_id: string
  title: string
  event_date: string | null
  sport: string | null
  created_at: string
  target_finish_s: number | null
  available_days: number | null
  status: 'active' | 'archived'
  /** Name the owner gave the event, or null. */
  event_name: string | null
  /** The plan the AI wrote for this target (see features/workspace/ai-plan.ts), or null. */
  ai_plan: AiPlanRecord | null
}

type CheckinRow = {
  user_id: string
  day: string
  status: 'sehat' | 'lemas' | 'demam' | 'sakit'
  updated_at: string
}

type GarminConnectionRow = {
  user_id: string
  connected_at: string
}

type GarminDailyRow = {
  user_id: string
  day: string
  steps: number | null
  distance_m: number | null
  step_goal: number | null
  sleep_seconds: number | null
  deep_seconds: number | null
  light_seconds: number | null
  rem_seconds: number | null
  awake_seconds: number | null
  resting_hr: number | null
  min_hr: number | null
  max_hr: number | null
  stress_level: number | null
  hrv_last_night: number | null
  hrv_status: string | null
  body_battery_high: number | null
  body_battery_low: number | null
  body_battery_latest: number | null
  body_battery_charged: number | null
  body_battery_drained: number | null
  raw: Json
  synced_at: string
}

type WithDefaults<Row, Optional extends keyof Row> = Omit<Row, Optional> & Partial<Pick<Row, Optional>>

export type Database = {
  public: {
    Tables: {
      activities: {
        Row: ActivityRow
        Insert: WithDefaults<
          ActivityRow,
          | 'id'
          | 'sport'
          | 'started_at'
          | 'distance_m'
          | 'duration_s'
          | 'avg_hr'
          | 'rpe'
          | 'recovery_h'
          | 'aerobic_stress'
          | 'anaerobic_stress'
          | 'vo2max'
          | 'calories'
          | 'source'
          | 'raw_summary'
          | 'synced_at'
        >
        Update: Partial<ActivityRow>
        Relationships: []
      }
      garmin_daily: {
        Row: GarminDailyRow
        Insert: WithDefaults<
          GarminDailyRow,
          | 'steps'
          | 'distance_m'
          | 'step_goal'
          | 'sleep_seconds'
          | 'deep_seconds'
          | 'light_seconds'
          | 'rem_seconds'
          | 'awake_seconds'
          | 'resting_hr'
          | 'min_hr'
          | 'max_hr'
          | 'stress_level'
          | 'hrv_last_night'
          | 'body_battery_high'
          | 'body_battery_low'
          | 'body_battery_latest'
          | 'body_battery_charged'
          | 'body_battery_drained'
          | 'hrv_status'
          | 'raw'
          | 'synced_at'
        >
        Update: Partial<GarminDailyRow>
        Relationships: []
      }
      garmin_connections: {
        Row: GarminConnectionRow
        Insert: WithDefaults<GarminConnectionRow, 'connected_at'>
        Update: Partial<GarminConnectionRow>
        Relationships: []
      }
      daily_checkins: {
        Row: CheckinRow
        Insert: WithDefaults<CheckinRow, 'updated_at'>
        Update: Partial<CheckinRow>
        Relationships: []
      }
      goals: {
        Row: GoalRow
        Insert: WithDefaults<
          GoalRow,
          | 'id'
          | 'event_date'
          | 'sport'
          | 'created_at'
          | 'target_finish_s'
          | 'available_days'
          | 'status'
          | 'ai_plan'
          | 'event_name'
        >
        Update: Partial<GoalRow>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      garmin_save_key: { Args: { api_key: string }; Returns: undefined }
      garmin_get_key: { Args: Record<PropertyKey, never>; Returns: string | null }
      garmin_delete_key: { Args: Record<PropertyKey, never>; Returns: undefined }
      ai_save_key: { Args: { api_key: string }; Returns: undefined }
      ai_get_key: { Args: Record<PropertyKey, never>; Returns: string | null }
      ai_has_key: { Args: Record<PropertyKey, never>; Returns: boolean }
      ai_delete_key: { Args: Record<PropertyKey, never>; Returns: undefined }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Activity = ActivityRow
export type Goal = GoalRow
export type GarminConnection = GarminConnectionRow
export type GarminDaily = GarminDailyRow
export type Checkin = CheckinRow
