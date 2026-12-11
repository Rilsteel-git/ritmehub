const TIME_ZONE = 'Asia/Bangkok'

const dateTimeFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
})

const EMPTY = '—'

export function formatStartedAt(value: string | null) {
  return value ? dateTimeFormat.format(new Date(value)) : EMPTY
}

export function formatDistance(meters: number | string | null) {
  return meters != null ? `${(Number(meters) / 1000).toFixed(2)} km` : EMPTY
}

export function formatDuration(seconds: number | string | null) {
  return seconds != null ? `${Math.round(Number(seconds) / 60)} menit` : EMPTY
}

/** Sports where pace (min per km) is the usual measure; for rides or swims it would mislead. */
const PACE_SPORT = /run|walk|hike/i

/** Average pace as m:ss /km from distance and (moving) time; "—" when it cannot be computed. */
export function formatPace(meters: number | string | null, seconds: number | string | null, sport?: string | null) {
  if (sport && !PACE_SPORT.test(sport)) return EMPTY
  const distance = meters != null ? Number(meters) : NaN
  const time = seconds != null ? Number(seconds) : NaN
  if (!Number.isFinite(distance) || !Number.isFinite(time) || distance <= 0 || time <= 0) return EMPTY
  const perKm = Math.round(time / (distance / 1000))
  return `${Math.floor(perKm / 60)}:${String(perKm % 60).padStart(2, '0')} /km`
}

export function formatHeartRate(bpm: number | null) {
  return bpm != null ? `${bpm} bpm` : EMPTY
}

/** Elapsed time as m:ss, or h:mm:ss from one hour up, for the big numbers on an activity card. */
export function formatClock(seconds: number | string | null) {
  const total = seconds != null ? Math.round(Number(seconds)) : NaN
  if (!Number.isFinite(total) || total <= 0) return EMPTY
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}
