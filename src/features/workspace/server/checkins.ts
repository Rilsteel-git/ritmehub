import 'server-only'
import type { Symptom } from '../readiness'
import type { CheckinDay } from '../today'
export type { CheckinDay }
import type { SupabaseServerClient } from '@/lib/supabase/server'

const STATUSES: readonly string[] = ['sehat', 'lemas', 'demam', 'sakit']
export const isSymptom = (value: unknown): value is Symptom => typeof value === 'string' && STATUSES.includes(value)

/** The owner's symptom check-ins since the given day (YYYY-MM-DD), newest first. Failures read as "none". */
export async function listCheckins(supabase: SupabaseServerClient, userId: string, since: string) {
  const { data, error } = await supabase
    .from('daily_checkins')
    .select('day,status')
    .eq('user_id', userId)
    .gte('day', since)
    .order('day', { ascending: false })
  if (error) {
    console.error('Check-in lookup failed:', error.message)
    return [] as CheckinDay[]
  }
  return (data ?? []) as CheckinDay[]
}

export async function saveCheckin(supabase: SupabaseServerClient, userId: string, day: string, status: Symptom) {
  const { error } = await supabase
    .from('daily_checkins')
    .upsert({ user_id: userId, day, status, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' })
  if (error) console.error('Check-in save failed:', error.message)
  return !error
}
