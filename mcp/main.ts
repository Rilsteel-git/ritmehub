/* Stdio entry for the Ritme MCP server. Reads RITME_SUPABASE_URL, RITME_SUPABASE_KEY and RITME_MCP_TOKEN from .env.mcp. */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createClient } from '@supabase/supabase-js'
import { resolve } from 'node:path'
import { createRitmeServer, type Call } from './server.ts'

try {
  process.loadEnvFile(resolve(import.meta.dirname, '..', '.env.mcp'))
} catch {
  // Variables may also come from the environment that launches the server.
}
const { RITME_SUPABASE_URL: url, RITME_SUPABASE_KEY: key, RITME_MCP_TOKEN: token } = process.env
if (!url || !key || !token) {
  console.error('Missing RITME_SUPABASE_URL, RITME_SUPABASE_KEY or RITME_MCP_TOKEN. Run: npm run mcp:token')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
const call: Call = async (fn, args) => {
  const { data, error } = await supabase.rpc(fn, { p_token: token, ...args })
  if (error) throw new Error(`Ritme data lookup failed (${error.code ?? 'error'}).`)
  return (data ?? []) as unknown[]
}

await createRitmeServer(call).connect(new StdioServerTransport())
