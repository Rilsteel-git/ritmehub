/** Activity summary as returned by the Garmin Personal API activity list. Every field is optional. */
export type GarminActivity = {
  activityId?: number | string
  activityName?: string
  activityType?: { typeKey?: string }
  startTimeGMT?: string
  distance?: number
  duration?: number
  averageHR?: number
  averageHeartRate?: number
}
