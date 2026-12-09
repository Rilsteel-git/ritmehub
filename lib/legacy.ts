import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export async function legacyBody(file: 'index.html' | 'app.html') {
  const html = await readFile(path.join(process.cwd(), 'prototype', file), 'utf8')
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
