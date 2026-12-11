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
import { deleteAiKey, saveAiKey } from '@/features/ai/key-store'
import { isSymptom, saveCheckin } from './checkins'
import { deleteGoal, saveGoal, updateGoal } from './goals-store'
import { refreshAiPlan } from './plan-data'
import { todayIso } from '../plan'
import { requireWorkspace } from './guard'

export type FormResult = { ok: boolean; message: string } | null

const text = (form: FormData, key: string) => {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function saveTargets(_: FormResult, form: FormData): Promise<FormResult> {
  await requireWorkspace('/workspace/plan/targets')
  const input = {
    goal: text(form, 'goal'),
    eventName: text(form, 'eventName'),
    event: text(form, 'event'),
    finish: text(form, 'finish'),
    available: text(form, 'available'),
  }
  if (input.goal && !(GOALS as readonly string[]).includes(input.goal))
    return { ok: false, message: 'Pilih target event dari daftar.' }
  if (input.eventName.length > 80) return { ok: false, message: 'Nama event maksimal 80 karakter.' }
  if (input.event && !validDay(input.event)) return { ok: false, message: 'Tanggal event tidak valid.' }
  if (input.finish && !FINISH_PATTERN.test(input.finish))
    return { ok: false, message: 'Gunakan format jam:menit:detik, misalnya 02:15:00.' }
  if (input.available && !AVAILABLE_DAYS.map(String).includes(input.available))
    return { ok: false, message: 'Pilih jumlah hari latihan dari daftar.' }
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  const editing = text(form, 'goalId')
  if (editing && !UUID.test(editing)) return { ok: false, message: 'Target yang diubah tidak dikenal.' }
  let goalId: string
  let isActive = true
  try {
    if (editing) {
      const updated = await updateGoal(session.supabase, session.user.id, editing, input)
      goalId = updated.id
      isActive = updated.status === 'active'
    } else {
      goalId = await saveGoal(session.supabase, session.user.id, input)
    }
  } catch (error) {
    console.error('Target save failed:', error instanceof Error ? error.message : 'Unknown error')
    return { ok: false, message: 'Target belum bisa disimpan. Coba lagi.' }
  }
  // The AI refines the plan right away. If it cannot (no key, offline), the rule-based plan is still saved and shown.
  if (!isActive) {
    revalidatePath('/workspace', 'layout')
    redirect(routes.targets)
  }
  const ai = await aiFor(session, goalId)
  revalidatePath('/workspace', 'layout')
  // Back to the schedule, which confirms with a toast.
  redirect(`${routes.plan}?saved=1&ai=${ai}`)
}

/** Deletes one saved target for good. The confirmation happens in the browser before this runs. */
export async function deleteTarget(form: FormData) {
  await requireWorkspace(routes.targets)
  const id = text(form, 'goalId')
  const session = await ownerSession()
  if (session.ok && UUID.test(id)) {
    try {
      await deleteGoal(session.supabase, session.user.id, id)
    } catch {
      console.error('Target delete failed')
    }
  }
  revalidatePath('/workspace', 'layout')
  redirect(routes.targets)
}

type OwnerSession = Extract<Awaited<ReturnType<typeof ownerSession>>, { ok: true }>

async function aiFor(session: OwnerSession, goalId: string) {
  const { data } = await session.supabase.from('goals').select('*').eq('id', goalId).single()
  return data ? refreshAiPlan(session, data, todayIso()) : 'unavailable'
}

/** Asks the AI again for the active target, for example after the key was added or an earlier try failed. */
export async function regenerateAiPlan() {
  await requireWorkspace('/workspace/plan')
  const session = await ownerSession()
  if (!session.ok) redirect(routes.plan)
  const { data } = await session.supabase
    .from('goals')
    .select('id')
    .eq('user_id', session.user.id)
    .eq('status', 'active')
    .maybeSingle()
  const ai = data ? await aiFor(session, data.id) : 'no-plan'
  revalidatePath('/workspace/plan')
  redirect(`${routes.plan}?ai=${ai}`)
}

/** Saves or removes the Anthropic key used for AI plans. The key is never sent back to the browser. */
export async function saveAiKeyAction(key: string): Promise<SyncResult> {
  await requireWorkspace(routes.settings)
  if (!isSupabaseConfigured()) return { ok: false, message: 'Layanan data belum aktif.' }
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  const value = key.trim()
  if (value.length < 20 || /\s/.test(value)) return { ok: false, message: 'Tempel key API yang lengkap, tanpa spasi.' }
  try {
    await saveAiKey(session.supabase, value)
  } catch {
    console.error('AI key could not be stored')
    return { ok: false, message: 'Key belum bisa disimpan. Coba lagi.' }
  }
  revalidatePath(routes.settings)
  return { ok: true, message: 'Key AI tersimpan. Simpan target atau tekan "Susun ulang dengan AI" untuk memakainya.' }
}

export async function deleteAiKeyAction(): Promise<SyncResult> {
  await requireWorkspace(routes.settings)
  const session = await ownerSession()
  if (!session.ok) return { ok: false, message: session.error.message }
  try {
    await deleteAiKey(session.supabase)
  } catch {
    return { ok: false, message: 'Key belum bisa dihapus. Coba lagi.' }
  }
  revalidatePath(routes.settings)
  return { ok: true, message: 'Key AI dihapus. Rencana kembali memakai aturan saja.' }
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

/** One-tap symptom check-in for today. The day is always today in Jakarta time, never taken from the form. */
export async function saveCheckinAction(form: FormData) {
  await requireWorkspace(routes.plan)
  const status = text(form, 'status')
  // Only the pages that show the check-in may be returned to.
  const back = text(form, 'back') === routes.dashboard ? routes.dashboard : routes.plan
  if (!isSymptom(status) || !isSupabaseConfigured()) redirect(back)
  const session = await ownerSession()
  if (session.ok) await saveCheckin(session.supabase, session.user.id, todayIso(), status)
  revalidatePath(routes.plan)
  revalidatePath(routes.dashboard)
  redirect(back)
}

/** Saves how hard a run felt (RPE 1 to 10) on one of the owner's activities; RLS limits the update to their own rows. */
export async function saveRpeAction(form: FormData) {
  await requireWorkspace(routes.activities)
  const id = text(form, 'activity')
  const rpe = Number(text(form, 'rpe'))
  if (!id || !Number.isInteger(rpe) || rpe < 1 || rpe > 10 || !isSupabaseConfigured()) redirect(routes.activities)
  const session = await ownerSession()
  if (session.ok) {
    const { error } = await session.supabase
      .from('activities')
      .update({ rpe })
      .eq('user_id', session.user.id)
      .eq('garmin_activity_id', id)
    if (error) console.error('RPE save failed:', error.message)
  }
  revalidatePath(routes.activities)
  revalidatePath(routes.history)
  revalidatePath(routes.plan)
  revalidatePath(routes.dashboard)
  redirect(routes.activities)
}
