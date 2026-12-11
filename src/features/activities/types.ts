import type { Activity } from '@/types/database'

export type ActivityTableRow = Pick<
  Activity,
  'garmin_activity_id' | 'name' | 'sport' | 'started_at' | 'distance_m' | 'duration_s' | 'avg_hr'
> & { rpe?: number | null }
