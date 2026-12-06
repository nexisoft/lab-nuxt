// cms/src/fields/richText.ts
// Rich text edited with Lexical, plus a read-only `html` copy generated on read,
// so the Nuxt site renders plain HTML and never needs Lexical. Code blocks (posts) become <pre><code>.
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Field, RichTextField } from 'payload'
import { codeToHtml } from '../blocks/code'

export const richTextWithHtml = (
  name = 'content',
  {
    html = 'html',
    label,
    required = true,
    editor,
  }: { html?: string; label?: string; required?: boolean; editor?: RichTextField['editor'] } = {},
): Field[] => [
  { name, label, type: 'richText', required, ...(editor ? { editor } : {}) },
  {
    name: html,
    type: 'textarea',
    virtual: true,
    admin: { hidden: true },
    hooks: {
      afterRead: [
        ({ siblingData }) => {
          const value = siblingData?.[name] as SerializedEditorState | undefined
          if (!value) return ''
          return convertLexicalToHTML({
            data: value,
            converters: ({ defaultConverters }) => ({
              ...defaultConverters,
              blocks: {
                code: ({ node }: { node: { fields: { language?: string; code?: string } } }) => codeToHtml(node.fields),
              },
            }),
          })
        },
      ],
    },
  },
]
