// cms/src/seed/lexical.ts
// Minimal Lexical documents for seeding (paragraphs of plain text).
const text = (t: string) => ({ type: 'text', text: t, version: 1, format: 0, mode: 'normal', style: '', detail: 0 })
const paragraph = (t: string) => ({
  type: 'paragraph',
  version: 1,
  format: '',
  indent: 0,
  direction: 'ltr',
  textFormat: 0,
  children: [text(t)],
})

export function paragraphsToLexical(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      version: 1,
      format: '',
      indent: 0,
      direction: 'ltr',
      children: paragraphs.map(paragraph),
    },
  }
}

/** Very small HTML → paragraphs (seed content only uses <p> and <ul><li>). */
export function htmlToParagraphs(html: string): string[] {
  return html
    .split(/<\/(?:p|li)>/i)
    .map((chunk) => chunk.replace(/<[^>]+>/g, '').trim())
    .filter(Boolean)
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" }
const decode = (s: string) => s.replace(/&(#39|\w+);/g, (m, e: string) => ENTITIES[e] ?? m)
// Lexical text format flags.
const FORMAT: Record<string, number> = { strong: 1, b: 1, em: 2, i: 2, code: 16 }

/** Inline HTML → Lexical text and link nodes: <strong>/<b>, <em>/<i>, <code> and <a href>. */
const inline = (html: string, format = 0): unknown[] =>
  html
    .split(/(<(strong|b|em|i|code|a)(?:\s[^>]*)?>[\s\S]*?<\/\2>)/)
    .filter((part, i) => i % 3 !== 2 && part) // drop the captured tag names
    .flatMap((part) => {
      const m = /^<(strong|b|em|i|code|a)(\s[^>]*)?>([\s\S]*)<\/\1>$/.exec(part)
      if (!m) {
        const t = decode(part.replace(/<[^>]+>/g, ''))
        return t ? [{ ...text(t), format }] : []
      }
      const [, tag, attrs = '', inner = ''] = m
      if (tag === 'a') {
        const url = /href="([^"]*)"/.exec(attrs)?.[1] ?? ''
        return [
          {
            type: 'link',
            version: 3,
            format: '',
            indent: 0,
            direction: 'ltr',
            fields: { url: decode(url), newTab: false, linkType: 'custom' },
            children: inline(inner, format),
          },
        ]
      }
      return inline(inner, format | FORMAT[tag!]!)
    })

const element = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  version: 1,
  format: '',
  indent: 0,
  direction: 'ltr',
  children,
  ...extra,
})

/**
 * Seed HTML → a Lexical document: <p>, <h2>, <h3>, <ul>/<ol> with <li>, inline <code>, and
 * <pre><code class="language-x"> as the posts' code block. Enough for the seed posts; not a parser.
 */
export function htmlToLexical(html: string) {
  const nodes: unknown[] = []
  const re = /<(p|h2|h3|ul|ol|pre)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g
  let blockId = 0
  for (const m of html.matchAll(re)) {
    const [, tag, inner = ''] = m
    if (tag === 'p') nodes.push(element('paragraph', inline(inner), { textFormat: 0 }))
    else if (tag === 'h2' || tag === 'h3') nodes.push(element('heading', inline(inner), { tag }))
    else if (tag === 'ul' || tag === 'ol') {
      const items = [...inner.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((li, i) =>
        element('listitem', inline(li[1]!), { value: i + 1 }),
      )
      nodes.push(element('list', items, { listType: tag === 'ul' ? 'bullet' : 'number', tag, start: 1 }))
    } else if (tag === 'pre') {
      const code = /<code(?: class="language-([\w-]+)")?>([\s\S]*)<\/code>/.exec(inner)
      nodes.push({
        type: 'block',
        version: 2,
        format: '',
        fields: {
          id: `seedcode${String(++blockId).padStart(4, '0')}`,
          blockName: '',
          blockType: 'code',
          language: code?.[1] ?? 'plaintext',
          code: decode(code?.[2] ?? ''),
        },
      })
    }
  }
  return { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: nodes } }
}
