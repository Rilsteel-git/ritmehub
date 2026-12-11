import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createClient } from '@supabase/supabase-js'
import { createRitmeServer, type Call } from '../../../../mcp/server.ts'
import { getSupabaseConfig } from '@/lib/env/public'
import { apiError } from '@/lib/http'

/**
 * Remote Ritme MCP endpoint (Streamable HTTP, stateless) so Claude clients that cannot spawn the local stdio server can
 * still read the owner's summaries. The caller sends the same `ritme_mcp_…` token as the local server in
 * `Authorization: Bearer`; it is never stored here, only forwarded to the token-checked `mcp_*` database functions,
 * which hash it and only touch the owner's rows. No service role key is used.
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TOKEN_SHAPE = /^ritme_mcp_[A-Za-z0-9_-]{43}$/

const bearer = (request: Request) => /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1] ?? null

export async function POST(request: Request) {
  const config = getSupabaseConfig()
  if (!config) return apiError('not_configured', 'Server MCP belum dikonfigurasi.')

  const token = bearer(request)
  if (!token || !TOKEN_SHAPE.test(token)) {
    const res = apiError('unauthenticated', 'Token MCP tidak ada atau tidak valid.')
    res.headers.set('WWW-Authenticate', 'Bearer realm="ritme"')
    return res
  }

  const supabase = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const call: Call = async (fn, args) => {
    const { data, error } = await supabase.rpc(fn, { p_token: token, ...args })
    if (error) throw new Error(`Ritme data lookup failed (${error.code ?? 'error'}).`)
    return (data ?? []) as unknown[]
  }

  // Stateless: a fresh server and transport per request, plain JSON replies (no SSE stream to keep open).
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  try {
    await createRitmeServer(call).connect(transport)
    return await transport.handleRequest(request)
  } catch {
    return apiError('internal', 'Permintaan MCP gagal diproses.')
  }
}

/** Stateless mode has no server-initiated stream and no session to close. */
const notAllowed = () =>
  new Response(JSON.stringify({ error: { code: 'invalid_request', message: 'Gunakan POST.' } }), {
    status: 405,
    headers: { Allow: 'POST', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
export const GET = notAllowed
export const DELETE = notAllowed
