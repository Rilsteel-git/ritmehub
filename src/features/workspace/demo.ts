/** Demo profile, targets and coach replies. Stored only in the browser; no model calls. */

export type DemoProfile = {
  name: string
  sport: string
  goal: string
  /** Name of the event, free text, or empty. */
  eventName: string
  /** Event date, YYYY-MM-DD, or empty. */
  event: string
  /** Target finish hh:mm:ss, or empty. */
  finish: string
  /** Training days per week as a string ('' when not set). */
  available: string
}

export type ChatMessage = { role: 'user' | 'assistant'; text: string }

/** Only the questions are stored; replies are scripted and rebuilt from them. */
export type DemoState = { profile: DemoProfile; planned: boolean; questions: string[] }

export const DEFAULT_DEMO_STATE: DemoState = {
  profile: {
    name: 'Alex',
    sport: 'Lari',
    goal: 'Half marathon',
    eventName: '',
    event: '2027-03-14',
    finish: '',
    available: '',
  },
  planned: false,
  questions: [],
}

export const GOALS = ['5K', '10K', 'Half marathon', 'Marathon'] as const
export const AVAILABLE_DAYS = [2, 3, 4, 5, 6] as const
export const FINISH_PATTERN = /^\d{1,2}:[0-5]\d:[0-5]\d$/

export type TargetInput = Pick<DemoProfile, 'goal' | 'eventName' | 'event' | 'finish' | 'available'>

/** Applies the target form; fields imported from Garmin (name, sport) are never overwritten. */
export function applyTargets(profile: DemoProfile, input: TargetInput): DemoProfile {
  return {
    ...profile,
    goal: input.goal,
    eventName: input.eventName.trim(),
    event: input.event,
    finish: input.finish.trim(),
    available: input.available,
  }
}

export const MAX_MESSAGE = 1000
export const MAX_HISTORY = 20

export const COACH_PROMPTS = [
  'Berapa lama aku perlu istirahat?',
  'Apakah tidurku cukup?',
  'Persiapan event',
  'Bagaimana asupan makananku?',
] as const

/** Scripted coach reply for the demo; it never invents body metrics. */
export function coachAnswer(question: string, profile: DemoProfile): string {
  if (/istirahat|pulih|latihan/i.test(question))
    return 'Alurnya: aktivitas tersinkron, cek kelengkapan data, evaluasi beban dan tren pemulihan, lalu rekomendasi disertai alasan.\n\nAku belum bisa menentukan berapa jam kamu perlu istirahat. Jika Garmin menyediakan metrik pemulihan yang sesuai, sumber dan waktu ukurnya akan ditampilkan. Jika tidak, aku menjelaskan keterbatasannya tanpa mengarang durasi. Check-in tetap opsional.'
  if (/tidur/i.test(question))
    return 'Satu malam belum cukup untuk menyimpulkan kondisi tubuh. Angka tidur terbarumu ada di halaman Hari ini.\n\nCoach akan melihat tren beberapa malam, konsistensi waktu tidur, rasa kantuk, dan latihan terakhir. Tidur dievaluasi dari data yang tersedia; tidak ada target tidur wajib.'
  if (/event/i.test(question))
    return `Targetmu: ${profile.goal || 'belum ada event'}, tanggal ${profile.event || 'belum ditentukan'}.\n\nSebelum menyusun persiapan, coach membutuhkan jarak event, target finish, pengalaman, volume latihan terkini, hari tersedia, dan keluhan atau cedera. Jadwal kemudian dievaluasi mingguan dan setelah sesi berat. Program latihan personal belum dibuat otomatis.`
  if (/makan|asupan|nutrisi/i.test(question))
    return 'Garmin tidak otomatis memberi tahu semua makanan yang kamu konsumsi. Kita perlu catatan makanan, porsi, minuman, preferensi, alergi, dan sumber data yang disepakati.\n\nCoach dapat membantu meninjau kebiasaan dan persiapan makan sekitar latihan. Estimasi harus ditandai; data kalori wearable tidak dianggap sebagai kebutuhan asupan yang pasti.'
  return 'Setelah coach AI aktif, aku akan membaca ringkasan latihan, tren tidur, HRV jika tersedia, dan check-in kamu sebelum memberikan saran. Saat ini aku belum menganalisis datamu.'
}

/** Conversation shown in the coach screen, rebuilt from the stored questions. */
export function conversation(state: DemoState): ChatMessage[] {
  return state.questions.flatMap(text => [
    { role: 'user' as const, text },
    { role: 'assistant' as const, text: coachAnswer(text, state.profile) },
  ])
}

/** The state is kept in a cookie; older questions are dropped to stay under this many characters. */
export const MAX_STORED = 3000

/** Adds a question, keeping the newest ones that fit MAX_HISTORY and MAX_STORED. */
export function addQuestion(questions: string[], question: string): string[] {
  const text = question.trim().slice(0, MAX_MESSAGE)
  if (!text) return questions
  const next = [...questions, text].slice(-MAX_HISTORY)
  while (next.length > 1 && JSON.stringify(next).length > MAX_STORED) next.shift()
  return next
}

/** Reads a stored state defensively; anything malformed falls back to the defaults. */
export function parseDemoState(raw: string | undefined): DemoState {
  try {
    const saved = JSON.parse(raw ?? 'null') as Partial<DemoState> | null
    if (!saved || typeof saved !== 'object' || typeof saved.profile !== 'object') return DEFAULT_DEMO_STATE
    const profile = { ...DEFAULT_DEMO_STATE.profile }
    for (const key of Object.keys(profile) as (keyof DemoProfile)[]) {
      const value = (saved.profile as Record<string, unknown>)[key]
      if (typeof value === 'string') profile[key] = value.slice(0, 100)
    }
    return {
      profile,
      planned: saved.planned === true,
      questions: Array.isArray(saved.questions)
        ? saved.questions
            .filter((q): q is string => typeof q === 'string')
            .map(q => q.slice(0, MAX_MESSAGE))
            .slice(-MAX_HISTORY)
        : [],
    }
  } catch {
    return DEFAULT_DEMO_STATE
  }
}
