'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import { deleteGarminKey, readGarminKey, saveGarminKey } from '@/features/garmin/key-store'
import { GarminKeyRejected, verifyApiKey } from '@/features/garmin/personal-api'
import { syncAll } from '@/features/garmin/sync'
import { isSupabaseConfigured } from '@/lib/env/public'
import { addQuestion, AVAILABLE_DAYS, FINISH_PATTERN, GOALS } from '../demo'
import { validDay } from '../history'
import { routes } from '../nav'
import { readDemoState, writeDemoState } from './demo-store'
import { saveGoal } from './goals-store'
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
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  try {
    await saveGoal(session.supabase, session.user.id, input)
  } catch (error) {
    console.error('Target save failed:', error instanceof Error ? error.message : 'Unknown error')
    return { ok: false, message: 'Target belum bisa disimpan. Coba lagi.' }
  }
  revalidatePath('/workspace', 'layout')
  // Back to the schedule, which confirms with a toast.
  redirect(`${routes.plan}?saved=1`)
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

/** `at` tells two identical results apart, so a repeated sync shows its toast again. */
export type SyncResult = { ok: boolean; message: string; at?: number } | null

/**
 * Connects Garmin with a key the owner pastes in Settings. Garmin must accept the key first; only then is it stored
 * encrypted (Supabase Vault) and the connection recorded. The key is never returned, logged or kept in the browser.
 */
export async function connectGarmin(key: string): Promise<SyncResult> {
  await requireWorkspace(routes.settings)
  if (!isSupabaseConfigured()) return { ok: false, message: 'Layanan data belum aktif. Garmin belum bisa dihubungkan.' }
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  const apiKey = key.trim()
  if (apiKey.length < 20 || /\s/.test(apiKey))
    return { ok: false, message: 'Tempel key Garmin yang lengkap, tanpa spasi.' }
  try {
    await verifyApiKey(apiKey)
  } catch (error) {
    console.error('Garmin connect failed:', error instanceof GarminKeyRejected ? 'key rejected' : 'Garmin unreachable')
    return {
      ok: false,
      message:
        error instanceof GarminKeyRejected
          ? 'Garmin menolak key. Periksa isinya dan masa berlakunya, lalu coba lagi.'
          : 'Garmin belum bisa dihubungi. Coba lagi sebentar lagi.',
    }
  }
  try {
    await saveGarminKey(session.supabase, apiKey)
  } catch {
    console.error('Garmin key could not be stored')
    return { ok: false, message: 'Key valid, tapi gagal disimpan. Coba lagi.' }
  }
  const { error } = await session.supabase.from('garmin_connections').upsert({ user_id: session.user.id })
  if (error) {
    console.error('Garmin connection save failed:', error.message)
    return { ok: false, message: 'Key valid, tapi status koneksi gagal disimpan. Coba lagi.' }
  }
  revalidatePath('/workspace', 'layout')
  return { ok: true, message: 'Garmin terhubung.' }
}

/** Removes the stored key and the connection. Data already synced stays. */
export async function disconnectGarmin(): Promise<SyncResult> {
  await requireWorkspace(routes.settings)
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  try {
    await deleteGarminKey(session.supabase)
  } catch {
    console.error('Garmin key could not be deleted')
    return { ok: false, message: 'Koneksi belum bisa diputus. Coba lagi.' }
  }
  const { error } = await session.supabase.from('garmin_connections').delete().eq('user_id', session.user.id)
  if (error) {
    console.error('Garmin disconnect failed:', error.message)
    return { ok: false, message: 'Koneksi belum bisa diputus. Coba lagi.' }
  }
  revalidatePath('/workspace', 'layout')
  return { ok: true, message: 'Koneksi Garmin diputus.' }
}

/** Manual Garmin sync from the header. Never returns secrets; errors are generic. */
export async function syncGarmin(): Promise<SyncResult> {
  await requireWorkspace('/workspace')
  if (!isSupabaseConfigured()) return { ok: false, message: 'Layanan data belum aktif. Garmin belum terhubung.' }
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  if (!(await isGarminConnected(session.supabase, session.user.id)))
    return { ok: false, message: 'Garmin belum terhubung. Hubungkan di Pengaturan.' }
  const key = await readGarminKey(session.supabase)
  if (!key) return { ok: false, message: 'Key Garmin belum tersimpan. Tempel key di Pengaturan.' }
  const result = await syncAll(session.supabase, session.user.id, key)
  if (result.keyRejected)
    return {
      ok: false,
      message: 'Key Garmin ditolak atau kedaluwarsa. Ganti key di Pengaturan, rencana memakai data terakhir.',
      at: Date.now(),
    }
  if (!result.ok)
    return {
      ok: false,
      message:
        'Sinkronisasi gagal. Rencana tetap memakai data terakhir; coba lagi sebentar lagi atau periksa key Garmin di Pengaturan.',
      at: Date.now(),
    }
  revalidatePath('/workspace', 'layout')
  const parts = [
    result.activities === null ? 'aktivitas gagal' : `${result.activities} aktivitas`,
    result.days === null ? 'data harian gagal' : `${result.days} hari data harian`,
  ]
  const suffix = result.partial || result.activities === null || result.days === null ? ' (sebagian)' : ''
  return { ok: true, message: `Tersinkron: ${parts.join(', ')}${suffix}.`, at: Date.now() }
}
