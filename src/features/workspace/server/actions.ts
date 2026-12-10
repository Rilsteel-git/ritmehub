'use server'

import { revalidatePath } from 'next/cache'
import { ownerSession } from '@/features/auth/owner-session'
import { syncRecentActivities } from '@/features/garmin/sync'
import { isSupabaseConfigured } from '@/lib/env/public'
import { getGarminApiKey } from '@/lib/env/server'
import { addQuestion, applyTargets, AVAILABLE_DAYS, FINISH_PATTERN, GOALS } from '../demo'
import { validDay } from '../history'
import { readDemoState, writeDemoState } from './demo-store'
import { requireWorkspace } from './guard'

export type FormResult = { ok: boolean; message: string } | null

const text = (form: FormData, key: string) => {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

export async function saveTargets(_: FormResult, form: FormData): Promise<FormResult> {
  await requireWorkspace('/workspace/plan/targets')
  const input = {
    goal: text(form, 'goal'),
    event: text(form, 'event'),
    finish: text(form, 'finish'),
    available: text(form, 'available'),
  }
  if (input.goal && !(GOALS as readonly string[]).includes(input.goal))
    return { ok: false, message: 'Pilih target event dari daftar.' }
  if (input.event && !validDay(input.event)) return { ok: false, message: 'Tanggal event tidak valid.' }
  if (input.finish && !FINISH_PATTERN.test(input.finish))
    return { ok: false, message: 'Gunakan format jam:menit:detik, misalnya 02:15:00.' }
  if (input.available && !AVAILABLE_DAYS.map(String).includes(input.available))
    return { ok: false, message: 'Pilih jumlah hari latihan dari daftar.' }
  const state = await readDemoState()
  await writeDemoState({ ...state, profile: applyTargets(state.profile, input) })
  revalidatePath('/workspace', 'layout')
  return { ok: true, message: 'Target tersimpan di browser ini.' }
}

export async function togglePlanned() {
  await requireWorkspace('/workspace/plan')
  const state = await readDemoState()
  await writeDemoState({ ...state, planned: !state.planned })
  revalidatePath('/workspace/plan')
}

export async function askCoach(form: FormData) {
  await requireWorkspace('/workspace/coach')
  const state = await readDemoState()
  await writeDemoState({ ...state, questions: addQuestion(state.questions, text(form, 'question')) })
  revalidatePath('/workspace/coach')
}

export async function clearCoach() {
  await requireWorkspace('/workspace/coach')
  const state = await readDemoState()
  await writeDemoState({ ...state, questions: [] })
  revalidatePath('/workspace/coach')
}

export type SyncResult = { ok: boolean; message: string } | null

/** Manual Garmin sync from the header. Never returns secrets; errors are generic. */
export async function syncGarmin(): Promise<SyncResult> {
  await requireWorkspace('/workspace')
  if (!isSupabaseConfigured()) return { ok: false, message: 'Mode demo. Garmin belum terhubung.' }
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  const key = getGarminApiKey()
  if (!key) return { ok: false, message: 'Garmin belum terhubung. Atur koneksi di Pengaturan.' }
  try {
    const result = await syncRecentActivities(session.supabase, session.user.id, key)
    revalidatePath('/workspace', 'layout')
    return { ok: true, message: `${result.synced ?? 0} aktivitas tersinkron.` }
  } catch (error) {
    console.error('Garmin sync failed:', error instanceof Error ? error.message : 'Unknown error')
    return { ok: false, message: 'Sinkronisasi gagal. Periksa koneksi Garmin.' }
  }
}
