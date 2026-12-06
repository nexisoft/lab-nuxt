// server/utils/postHtml.ts
// Prepares a blog post's HTML once, on the server (the result is cached with the content):
// ids on h2/h3 headings for the contents list, highlighted code blocks, and a reading time.
// Highlighting runs here so visitors download no highlighter. Pure (unit-tested).
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import php from 'highlight.js/lib/languages/php'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import type { TocItem } from '#shared/types/site'

// The languages the CMS code block offers (cms/src/blocks/code.ts). Others are shown as plain text.
for (const [name, lang] of Object.entries({
  bash,
  css,
  dockerfile,
  javascript,
  json,
  php,
  python,
  sql,
  typescript,
  xml,
  yaml,
}))
  hljs.registerLanguage(name, lang)
hljs.registerAliases(['html', 'vue'], { languageName: 'xml' })
hljs.registerAliases(['shell', 'sh'], { languageName: 'bash' })
hljs.registerAliases(['js'], { languageName: 'javascript' })
hljs.registerAliases(['ts'], { languageName: 'typescript' })

const WORDS_PER_MINUTE = 220

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' }
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] === '#') return String.fromCodePoint(e[1]?.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1))
    return ENTITIES[e] ?? m
  })
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')

/** "What's new in 2026?" → "whats-new-in-2026" */
export function headingId(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

/** Adds an id to every h2 and h3 (keeping any it already has) and lists them in order. */
export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  const used = new Map<string, number>()
  const out = html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (_m, level: string, attrs = '', inner: string) => {
    const text = decode(stripTags(inner)).replace(/\s+/g, ' ').trim()
    if (!text) return _m
    const existing = /\sid="([^"]+)"/.exec(attrs)?.[1]
    let id = existing ?? headingId(text)
    if (!existing) {
      const n = used.get(id) ?? 0
      used.set(id, n + 1)
      if (n) id = `${id}-${n + 1}`
    }
    toc.push({ id, text, level: Number(level) as 2 | 3 })
    return `<h${level}${existing ? attrs : `${attrs} id="${id}"`}>${inner}</h${level}>`
  })
  return { html: out, toc }
}

/** Highlights <pre><code class="language-x"> blocks; unknown languages are left as they are. */
export function highlightCode(html: string): string {
  return html.replace(
    /<pre([^>]*)><code class="language-([\w-]+)"([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (m, preAttrs: string, lang: string, codeAttrs: string, code: string) => {
      if (!hljs.getLanguage(lang)) return m
      const value = hljs.highlight(decode(code), { language: lang, ignoreIllegals: true }).value
      return `<pre${preAttrs}><code class="hljs language-${lang}"${codeAttrs}>${value}</code></pre>`
    },
  )
}

/** Minutes to read, at least 1. Code counts too: people read it. */
export function readingMinutes(html: string): number {
  const words = decode(stripTags(html)).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

export function preparePostHtml(html: string): { html: string; toc: TocItem[]; readingMinutes: number } {
  const withIds = addHeadingIds(html)
  return { html: highlightCode(withIds.html), toc: withIds.toc, readingMinutes: readingMinutes(html) }
}
