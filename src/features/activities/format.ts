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

export function formatHeartRate(bpm: number | null) {
  return bpm != null ? `${bpm} bpm` : EMPTY
}
