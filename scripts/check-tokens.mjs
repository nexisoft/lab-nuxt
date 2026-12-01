// scripts/check-tokens.mjs
// Finds Tailwind palette colours (bg-indigo-600) and raw hex colours in components.
// From M2 on, components must use theme tokens (bg-primary, text-muted ...) so the CMS can restyle them.
//
//   npm run lint:tokens            → fails on any hard-coded colour
//   npm run lint:tokens -- --report → lists them but exits 0 (used in CI until M2 converts the pages)
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const REPORT_ONLY = process.argv.includes('--report')
// Decorations may use fixed colours (e.g. the Kenyan flag is defined by law).
const ALLOW = ['app/components/decorations/']

const PALETTE =
  /\b(?:bg|text|border|ring|from|via|to|fill|stroke|outline|divide|placeholder|decoration|shadow|accent|caret)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g
// (?<!&) skips HTML entities such as &#10003;
const HEX = /(?<!&)#[0-9a-fA-F]{3,8}\b/g

const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(vue|ts)$/.test(name)) files.push(path)
  }
}
walk(join(ROOT, 'app'))

const byFile = new Map()
for (const file of files) {
  const rel = relative(ROOT, file)
  if (ALLOW.some((a) => rel.startsWith(a))) continue
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      const hits = [...(line.match(PALETTE) ?? []), ...(line.match(HEX) ?? [])]
      if (hits.length) byFile.set(rel, [...(byFile.get(rel) ?? []), ...hits.map((h) => `${i + 1}: ${h}`)])
    })
}

const total = [...byFile.values()].reduce((n, hits) => n + hits.length, 0)
if (!total) {
  console.log(`Token check passed (${files.length} files).`)
  process.exit(0)
}

for (const [file, hits] of byFile)
  console.log(`${file}  (${hits.length})\n  ${hits.slice(0, 5).join('\n  ')}${hits.length > 5 ? '\n  ...' : ''}`)
console.log(`\n${total} hard-coded colour(s) in ${byFile.size} file(s). Use theme tokens instead (from M2).`)
process.exit(REPORT_ONLY ? 0 : 1)
