/** Static, illustrative landing-page content. Every number here is sample data, never user data. */

export const SPORTS = ['run', 'cycle', 'hike', 'swim', 'strength'] as const
export type Sport = (typeof SPORTS)[number]

export type SportExample = {
  name: string
  tagline: string
  metricLabel: string
  value: string
  unit: string
  caption: string
  bandCopy: string
}

export const sportExamples: Record<Sport, SportExample> = {
  run: {
    name: 'Lari',
    tagline: 'Setiap langkah punya cerita.',
    metricLabel: 'JARAK AKTIVITAS',
    value: '8.4',
    unit: 'km',
    caption: 'Setiap kilometer punya konteks.',
    bandCopy: 'Pace dan HR per kilometer, dibaca bersama beban mingguanmu.',
  },
  cycle: {
    name: 'Sepeda',
    tagline: 'Setiap kayuhan jadi progres.',
    metricLabel: 'JARAK AKTIVITAS',
    value: '24.8',
    unit: 'km',
    caption: 'Dari kayuhan, menjadi gambaran progres.',
    bandCopy: 'Jarak, durasi, dan intensitas di jalan, tanpa kehilangan konteks.',
  },
  hike: {
    name: 'Hiking',
    tagline: 'Setiap tanjakan tercatat.',
    metricLabel: 'ELEVASI NAIK',
    value: '640',
    unit: 'm',
    caption: 'Setiap tanjakan tercatat dalam ritmemu.',
    bandCopy: 'Elevasi dan waktu bergerak di jalur, untuk pemulihan yang lebih masuk akal.',
  },
  swim: {
    name: 'Renang',
    tagline: 'Setiap putaran lebih dipahami.',
    metricLabel: 'JARAK AKTIVITAS',
    value: '1,200',
    unit: 'm',
    caption: 'Setiap sesi memiliki ritmenya sendiri.',
    bandCopy: 'Jarak dan durasi sesi kolam, dicatat dalam satu riwayat.',
  },
  strength: {
    name: 'Kekuatan',
    tagline: 'Setiap repetisi terukur.',
    metricLabel: 'DURASI AKTIVITAS',
    value: '45',
    unit: 'menit',
    caption: 'Konsistensi dibangun sesi demi sesi.',
    bandCopy: 'Durasi dan HR sesi kekuatan, sebagai bagian dari beban latihanmu.',
  },
}

export const navLinks = [
  { href: '#aktivitas', label: 'Aktivitasmu' },
  { href: '#olahraga', label: 'Olahraga' },
  { href: '#preview', label: 'Preview' },
  { href: '#cara-kerja', label: 'Cara kerja' },
] as const

export const features = [
  {
    title: 'Aktivitasmu.',
    body: 'Riwayat dan detail berbagai olahraga, dengan metrik yang relevan untuk setiap jenis sesi.',
    tag: 'RIWAYAT / DETAIL SESI',
    icon: 'M3 17h7l4-10 5 20 4-10h6',
  },
  {
    title: 'Pemulihanmu.',
    body: 'Tren tidur, beban aktivitas, dan indikator yang tersedia menjadi konteks evaluasi berikutnya.',
    tag: 'TIDUR / BEBAN / TREN',
    icon: 'M26 19A10 10 0 0 1 13 6a11 11 0 1 0 13 13Z',
  },
  {
    title: 'Langkah berikutnya.',
    body: 'Arahan latihan dan persiapan target dengan bantuan AI, disertai alasan dan batas data.',
    tag: 'COACH / RENCANA / TARGET',
    icon: 'M16 5a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm0 6L29 3m-6 0h6v6',
  },
] as const

export const steps = [
  {
    title: 'Masuk & hubungkan Garmin.',
    body: 'Masuk ke ruang pribadimu, lalu siapkan koneksi Garmin sekali dari Pengaturan melalui backend yang aman.',
  },
  {
    title: 'Sinkronkan aktivitas.',
    body: 'Data tersedia setelah tersinkron. Perbarui dari aplikasi saat membutuhkan ringkasan terbaru.',
  },
  {
    title: 'Lihat arahanmu.',
    body: 'Evaluasi aktivitas dan rencana berikutnya, sesuai konteks data dan tujuan pribadi.',
  },
] as const

export type PreviewKey = 'activity' | 'recovery' | 'plan'

export const previewExamples: Record<
  PreviewKey,
  {
    tab: string
    kicker: string
    title: string
    stats: { label: string; value: string; unit?: string }[]
    chart: string
    coachTitle: string
    coach: string
    note: string
    bars: number[]
    axis: [string, string]
  }
> = {
  activity: {
    tab: 'Aktivitas',
    kicker: 'AKTIVITAS / CONTOH SESI',
    title: 'Satu sesi. Banyak cerita.',
    stats: [
      { label: 'Total aktivitas', value: '42', unit: 'menit' },
      { label: 'HR rata-rata', value: '138', unit: 'bpm' },
      { label: 'Jenis sesi', value: 'Aktif' },
    ],
    chart: 'Ritme aktivitas',
    coachTitle: 'Konteks sebelum kesimpulan.',
    coach:
      'Detail sesi, tren, dan kualitas data menjadi dasar evaluasi. Contoh ini belum menganalisis kondisi tubuhmu.',
    note: 'Durasi dan HR hanya contoh tampilan.',
    bars: [35, 58, 45, 75, 54, 90, 70, 85, 62, 72, 55, 68],
    axis: ['AWAL SESI', 'AKHIR SESI'],
  },
  recovery: {
    tab: 'Pemulihan',
    kicker: 'PEMULIHAN / CONTOH TREN',
    title: 'Ruang untuk beristirahat.',
    stats: [
      { label: 'Tidur contoh', value: '7j 24m' },
      { label: 'HRV contoh', value: '48', unit: 'ms' },
      { label: 'Sumber data', value: 'Demo' },
    ],
    chart: 'Tren ilustrasi pemulihan',
    coachTitle: 'Melihat tren, bukan satu angka.',
    coach:
      'Tidur, aktivitas, dan indikator yang tersedia memberi konteks pemulihan. Demo ini belum menghitung kebutuhan istirahatmu.',
    note: 'Bukan penilaian kesiapan atau diagnosis.',
    bars: [40, 48, 43, 62, 55, 67, 58, 71, 65, 78, 72, 82],
    axis: ['PERIODE CONTOH', 'ILUSTRASI'],
  },
  plan: {
    tab: 'Rencana',
    kicker: 'RENCANA / CONTOH TARGET',
    title: 'Tujuanmu, langkah demi langkah.',
    stats: [
      { label: 'Hari tersedia', value: '3', unit: '/minggu' },
      { label: 'Target', value: 'Pribadi' },
      { label: 'Status rencana', value: 'Contoh' },
    ],
    chart: 'Distribusi aktivitas · ilustrasi',
    coachTitle: 'Arahan yang mengikuti tujuan.',
    coach:
      'Rencana mempertimbangkan histori aktivitas dan targetmu. Jadwal di preview ini adalah ilustrasi, belum personal.',
    note: 'Atur target sebenarnya di Rencana Latihan.',
    bars: [60, 15, 45, 15, 72, 20, 35, 15, 62, 20, 45, 15],
    axis: ['PERIODE CONTOH', 'ILUSTRASI'],
  },
}

export const statement =
  'Ritme membaca aktivitas, tidur, dan pemulihanmu dalam satu cerita, lalu menjelaskan langkah berikutnya dengan sumber data yang jelas.'
