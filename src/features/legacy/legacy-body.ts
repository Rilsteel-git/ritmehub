import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export type LegacyTemplate = 'index.html' | 'app.html'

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
  return file === 'app.html'
    ? adapted.replace('</nav>', '<a href="/activities"><span>Aktivitas Garmin</span></a></nav>')
    : adapted
}
