// cms/src/fields/richText.ts
// Rich text edited with Lexical, plus a read-only `html` copy generated on read,
// so the Nuxt site renders plain HTML and never needs Lexical.
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Field } from 'payload'

export const richTextWithHtml = (name = 'content'): Field[] => [
  { name, type: 'richText', required: true },
  {
    name: 'html',
    type: 'textarea',
    virtual: true,
    admin: { hidden: true },
    hooks: {
      afterRead: [
        ({ siblingData }) => {
          const value = siblingData?.[name] as SerializedEditorState | undefined
          return value ? convertLexicalToHTML({ data: value }) : ''
        },
      ],
    },
  },
]
