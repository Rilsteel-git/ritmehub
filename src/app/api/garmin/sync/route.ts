import { ownerSession } from '@/features/auth/owner-session'
import { isGarminConnected } from '@/features/garmin/connection'
import { syncAll } from '@/features/garmin/sync'
import { getGarminApiKey } from '@/lib/env/server'
import { apiError, apiJson } from '@/lib/http'

export const runtime = 'nodejs'

export async function POST() {
  const session = await ownerSession()
  if (!session.ok) return apiError(session.error.code, session.error.message)
  const key = getGarminApiKey()
  if (!key) return apiError('not_configured', 'Garmin Personal API key belum dikonfigurasi.')
  if (!(await isGarminConnected(session.supabase, session.user.id)))
    return apiError('not_configured', 'Garmin belum dihubungkan. Hubungkan di Pengaturan.')
  try {
    const result = await syncAll(session.supabase, session.user.id, key)
    if (!result.ok)
      return apiError('upstream_failed', 'Sinkronisasi Garmin gagal. Periksa key, izin, dan konfigurasi database.')
    return apiJson(result)
  } catch (error) {
    console.error('Garmin sync failed:', error instanceof Error ? error.message : 'Unknown error')
    return apiError('upstream_failed', 'Sinkronisasi Garmin gagal. Periksa key, izin, dan konfigurasi database.')
  }
}
