/**
 * Supabase schema types, kept in sync with supabase/migrations by hand.
 * Once the project is linked, replace with `supabase gen types typescript`.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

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
          | 'source'
          | 'raw_summary'
          | 'synced_at'
        >
        Update: Partial<ActivityRow>
        Relationships: []
      }
      goals: {
        Row: GoalRow
        Insert: WithDefaults<GoalRow, 'id' | 'event_date' | 'sport' | 'created_at'>
        Update: Partial<GoalRow>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Activity = ActivityRow
export type Goal = GoalRow
