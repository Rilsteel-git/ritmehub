/** Dummy data for the landing-page dashboard preview. Never read from the API. */

export const previewMetrics = [
  {
    label: 'Tidur semalam',
    value: '7',
    unit: 'j 24m',
    note: 'Di atas rata-rata pekanan',
    icon: 'M20 15A8 8 0 0 1 9 4a9 9 0 1 0 11 11Z',
  },
  { label: 'HRV malam', value: '48', unit: 'ms', note: 'Stabil 7 hari terakhir', icon: 'M3 12h4l3-8 4 16 3-8h4' },
  {
    label: 'Denyut istirahat',
    value: '54',
    unit: 'bpm',
    note: 'Turun 2 bpm',
    icon: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
  },
  {
    label: 'Jarak pekan ini',
    value: '13.4',
    unit: 'km',
    note: 'Dari 3 sesi',
    icon: 'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM7 17h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6',
  },
] as const

export const previewWeek = [
  { day: 'S', km: 5 },
  { day: 'S', km: 0 },
  { day: 'R', km: 8.4 },
  { day: 'K', km: 0 },
  { day: 'J', km: 0 },
  { day: 'S', km: 0 },
  { day: 'M', km: 0 },
] as const

export const previewHistory = [
  { date: 'Rab, 9 Des', sport: 'Lari', distance: '8.4 km', duration: '52:10', hr: '146 bpm' },
  { date: 'Sen, 7 Des', sport: 'Lari', distance: '5.0 km', duration: '31:45', hr: '139 bpm' },
  { date: 'Sab, 5 Des', sport: 'Sepeda', distance: '24.8 km', duration: '1:04:20', hr: '131 bpm' },
  { date: 'Kam, 3 Des', sport: 'Kekuatan', distance: '—', duration: '45:00', hr: '118 bpm' },
  { date: 'Sel, 1 Des', sport: 'Renang', distance: '1,200 m', duration: '38:30', hr: '127 bpm' },
] as const

export const previewPlan = [
  { day: 'Sen', title: 'Easy run', detail: '5 km · santai' },
  { day: 'Sel', title: 'Istirahat', detail: 'Pemulihan' },
  { day: 'Rab', title: 'Interval', detail: '6 × 400 m' },
  { day: 'Kam', title: 'Kekuatan', detail: '40 menit' },
  { day: 'Jum', title: 'Istirahat', detail: 'Mobilitas' },
  { day: 'Sab', title: 'Long run', detail: '12 km' },
  { day: 'Min', title: 'Sepeda santai', detail: '45 menit' },
] as const

export const previewChat = [
  { from: 'user', text: 'Apakah aku siap interval besok?' },
  {
    from: 'coach',
    text: 'Tidurmu 7j 24m dan HRV stabil, tapi long run Sabtu cukup berat. Saran: interval tetap jalan, kurangi jadi 5 × 400 m dan jaga pemanasan 15 menit.',
  },
] as const
