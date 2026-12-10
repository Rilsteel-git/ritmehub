import { isSupabaseConfigured } from '@/lib/env/public'
import { getOwnerUserId } from '@/lib/env/server'
import { apiJson } from '@/lib/http'

/** Reports which integrations are configured. Booleans only; never echoes values. */
export async function GET() {
  const supabase = isSupabaseConfigured()
  return apiJson({
    mode: supabase ? 'configured' : 'demo',
    supabase,
    owner: getOwnerUserId() !== null,
    ai: false,
  })
}
