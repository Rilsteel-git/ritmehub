// Generates src/styles/tokens.css (Tailwind @theme) from design/tokens.json.
// Usage: node scripts/sync-tokens.ts [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

type Tokens = { color: Record<string, string>; chart: Record<string, string>; shadow: Record<string, string> }

const root = path.resolve(import.meta.dirname, '..')
const source = path.join(root, 'design', 'tokens.json')
const target = path.join(root, 'src', 'styles', 'tokens.css')

const kebab = (key: string) => key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)

export function renderTokens(tokens: Tokens): string {
  const lines = [
    ...Object.entries(tokens.color).map(([k, v]) => `  --color-ws-${kebab(k)}: ${v};`),
    ...Object.entries(tokens.chart).map(([k, v]) => `  --color-chart-${kebab(k)}: ${v};`),
    ...Object.entries(tokens.shadow).map(([k, v]) => `  --shadow-${kebab(k)}: ${v};`),
  ]
  return `/* Generated from design/tokens.json by \`npm run tokens\`. Do not edit by hand. */\n@theme {\n${lines.join('\n')}\n}\n`
}

const css = renderTokens(JSON.parse(readFileSync(source, 'utf8')) as Tokens)
if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(target, 'utf8')
  } catch {}
  if (current !== css) {
    console.error('src/styles/tokens.css is out of date. Run: npm run tokens')
    process.exit(1)
  }
} else {
  writeFileSync(target, css)
  console.log('Wrote src/styles/tokens.css')
}
