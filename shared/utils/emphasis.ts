// shared/utils/emphasis.ts
// Headings typed in the CMS may mark words for emphasis with stars:
//   "Software that runs your business. *Books that pass the audit.*"
// The stars become <em> (HeadingText.vue); editorial typography sets it in italic brand colour.
// Pure (unit-tested). No HTML is ever taken from the text.

export interface EmphasisPart {
  text: string
  em: boolean
}

/** Splits at *pairs of stars*. A lone star stays as it is. */
export function emphasisParts(text: string): EmphasisPart[] {
  const parts: EmphasisPart[] = []
  let last = 0
  for (const m of text.matchAll(/\*([^*\n]+)\*/g)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), em: false })
    parts.push({ text: m[1]!, em: true })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), em: false })
  return parts
}

/** The text without the emphasis stars, for titles, alt text and search. */
export const withoutEmphasis = (text: string) => text.replace(/\*([^*\n]+)\*/g, '$1')
