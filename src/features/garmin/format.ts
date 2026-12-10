const EMPTY = '—'

const dayFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Sleep or any span in seconds as "7j 24m". */
export function formatSpan(seconds: number | null) {
  if (seconds == null) return EMPTY
  const minutes = Math.round(seconds / 60)
  return `${Math.floor(minutes / 60)}j ${String(minutes % 60).padStart(2, '0')}m`
}

/** A YYYY-MM-DD calendar day as "9 Des". */
export function formatDay(day: string) {
  return dayFormat.format(new Date(`${day}T00:00:00Z`))
}

export function formatNumber(value: number | null) {
  return value == null ? EMPTY : value.toLocaleString('id-ID')
}

/** The newest row that has a value for `key`, so a card can say which day its number is from. */
export function latestWith<Row extends { day: string }>(rows: Row[], key: keyof Row) {
  return rows.find(row => row[key] != null) ?? null
}
