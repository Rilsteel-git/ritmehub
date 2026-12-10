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

export const statement =
  'Ritme membaca aktivitas, tidur, dan pemulihanmu dalam satu cerita, lalu menjelaskan langkah berikutnya dengan sumber data yang jelas.'

/** Supporting points shown under the "Tentang Ritme" statement. */
export const pillars = [
  {
    title: 'Satu tempat.',
    body: 'Aktivitas, tidur, dan pemulihan dibaca bersama, bukan sebagai angka yang terpisah-pisah.',
  },
  {
    title: 'Sumber yang jelas.',
    body: 'Setiap saran menyebut data yang dipakai, termasuk ketika datanya belum lengkap.',
  },
  {
    title: 'Milikmu sendiri.',
    body: 'Ruang pribadi untukmu: data latihan tidak dibagikan ke siapa pun.',
  },
] as const

/** Highlight strip under the hero. */
export const highlights = [
  { title: 'Aktivitas', body: 'Riwayat setiap sesi', icon: 'M3 12h4l3-8 4 16 3-8h4' },
  { title: 'Pemulihan', body: 'Tidur & beban latihan', icon: 'M20 15A8 8 0 0 1 9 4a9 9 0 1 0 11 11Z' },
  { title: 'Rencana', body: 'Menuju target event', icon: 'M4 6h16v14H4ZM8 3v5M16 3v5M4 11h16' },
  {
    title: 'Coach pribadi',
    body: 'Saran beserta alasannya',
    icon: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',
  },
] as const
