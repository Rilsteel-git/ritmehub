import { listActivities } from '@/features/activities/queries'
import { ownerSession } from '@/features/auth/owner-session'
import { apiError, apiJson } from '@/lib/http'

export async function GET() {
  const session = await ownerSession()
  if (!session.ok) return apiError(session.error.code, session.error.message)
  const { data, error } = await listActivities(session.supabase, session.user.id)
  if (error) return apiError('internal', 'Aktivitas belum bisa dimuat.')
  return apiJson({ activities: data })
}
