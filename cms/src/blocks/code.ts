// cms/src/blocks/code.ts
// A code block inside rich text (posts). Saved as plain text with a language; the site highlights it
// on the server (server/utils/postHtml.ts), so the languages here match the ones registered there.
import type { Block } from 'payload'

export const CODE_LANGUAGES: [string, string][] = [
  ['plaintext', 'Plain text'],
  ['bash', 'Shell'],
  ['css', 'CSS'],
  ['dockerfile', 'Dockerfile'],
  ['html', 'HTML'],
  ['javascript', 'JavaScript'],
  ['json', 'JSON'],
  ['php', 'PHP'],
  ['python', 'Python'],
  ['sql', 'SQL'],
  ['typescript', 'TypeScript'],
  ['yaml', 'YAML'],
]

export const CodeSnippet: Block = {
  slug: 'code',
  labels: { singular: 'Code', plural: 'Code' },
  fields: [
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'plaintext',
      options: CODE_LANGUAGES.map(([value, label]) => ({ value, label })),
    },
    { name: 'code', type: 'code', required: true },
  ],
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** The HTML the site expects: <pre><code class="language-x">…</code></pre>. */
export const codeToHtml = (fields: { language?: string; code?: string }): string =>
  `<pre><code class="language-${(fields.language || 'plaintext').replace(/[^\w-]/g, '')}">${escapeHtml(fields.code ?? '')}</code></pre>`
