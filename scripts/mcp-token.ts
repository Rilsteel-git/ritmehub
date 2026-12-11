/*
 * Makes the token for the local Ritme MCP server. The token is written to .env.mcp (git-ignored) and is never printed;
 * only its SHA-256 hash and the SQL that registers it are. Run: npm run mcp:token
 * Pass --write to allow the write tools (check-in, set/update target); without it the token is read only.
 * Re-running refuses to overwrite an existing token; pass --rotate to replace it (then revoke the old hash).
 */
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const target = resolve(root, '.env.mcp')
if (existsSync(target) && !process.argv.includes('--rotate')) {
  console.error('.env.mcp already exists. Use --rotate to replace the token (and revoke the old one in the database).')
  process.exit(1)
}

const env = Object.fromEntries(
  readFileSync(resolve(root, '.env.local'), 'utf8')
    .split(/\r?\n/)
    .filter(line => line.includes('=') && !line.trimStart().startsWith('#'))
    .map(line => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()]),
)
const url = env.NEXT_PUBLIC_SUPABASE_URL
const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const owner = env.RITME_OWNER_USER_ID
if (!url || !key || !owner) {
  console.error(
    '.env.local needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and RITME_OWNER_USER_ID.',
  )
  process.exit(1)
}

const token = `ritme_mcp_${randomBytes(32).toString('base64url')}`
writeFileSync(target, `RITME_SUPABASE_URL=${url}\nRITME_SUPABASE_KEY=${key}\nRITME_MCP_TOKEN=${token}\n`, {
  mode: 0o600,
})
const hash = createHash('sha256').update(token).digest('hex')
console.log('Token saved to .env.mcp (not shown). Register its hash in the database:')
const write = process.argv.includes('--write')
console.log(
  `insert into public.mcp_tokens (user_id, token_hash${write ? ', can_write' : ''}) values ('${owner}', '${hash}'${write ? ', true' : ''});`,
)
console.log(
  write ? 'This token can write (check-in, targets).' : 'This token is read only. Use --write to allow writes.',
)
