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
