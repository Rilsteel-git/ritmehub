import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

/** Only the workspace is still a prototype template; the landing page is React. */
export type LegacyTemplate = 'app.html'

/** Sign-out control added to the workspace header (POST, see app/(auth)/auth/logout). */
const LOGOUT_FORM =
  '<form method="post" action="/auth/logout" style="margin:0"><button class="btn secondary sync-button" type="submit">Keluar</button></form>'

/** Directory holding the prototype HTML templates (server-only, not publicly served). */
const TEMPLATE_DIR = path.join(process.cwd(), 'legacy')

/** Reads a prototype template and returns its <body>, without scripts and with links mapped to Next routes. */
export async function legacyBody(file: LegacyTemplate) {
  const html = await readFile(path.join(TEMPLATE_DIR, file), 'utf8')
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]
  if (!body) throw new Error(`Missing body in ${file}`)
  const adapted = body
    .replace(/<script\b[^>]*><\/script>/gi, '')
    .replaceAll('href="app.html#', 'href="/workspace#')
    .replaceAll('href="app.html"', 'href="/workspace"')
    .replaceAll('href="index.html"', 'href="/"')
  return adapted
    .replace('</nav>', '<a href="/activities"><span>Aktivitas Garmin</span></a></nav>')
    .replace('</a></div></header>', `</a>${LOGOUT_FORM}</div></header>`)
}
