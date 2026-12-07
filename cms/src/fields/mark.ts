// cms/src/fields/mark.ts
// Site settings → Brand → Mark: the logo's symbol as SVG path data, drawn line by line in the
// hero's "mark" layout. Only plain path data is accepted (the site checks again before drawing:
// shared/utils/mark.ts).
import type { Field } from 'payload'

const VIEWBOX = /^-?\d+(\.\d+)?([\s,]+-?\d+(\.\d+)?){3}$/
const PATH = /^[MmLlHhVvCcSsQqTtAaZz\d\s,.+\-eE]+$/

export const markField: Field = {
  name: 'mark',
  label: 'Mark (for the hero drawing)',
  type: 'group',
  admin: {
    description:
      'Optional. The symbol from your logo as SVG paths, so the hero can draw it. Open the logo SVG in a text editor and copy the viewBox and each path’s d="…".',
  },
  fields: [
    {
      name: 'viewBox',
      type: 'text',
      admin: { description: 'From the <svg> tag, e.g. "0 0 679.4 623".' },
      validate: (v: string | null | undefined) =>
        !v?.trim() || VIEWBOX.test(v.trim()) ? true : 'Four numbers, e.g. "0 0 100 100".',
    },
    {
      name: 'paths',
      type: 'array',
      maxRows: 6,
      labels: { singular: 'Path', plural: 'Paths' },
      fields: [
        {
          name: 'd',
          label: 'Path data',
          type: 'textarea',
          required: true,
          validate: (v: string | null | undefined) => {
            if (!v?.trim()) return 'Paste the path data (the d="…" part of a <path>).'
            if (v.length > 20000) return 'This path is too long (over 20,000 characters).'
            return PATH.test(v.trim()) ? true : 'Only path data: letters like M, C, L, Z, numbers, spaces and commas.'
          },
        },
        {
          name: 'tone',
          label: 'Colour',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { value: 'primary', label: 'Main colour' },
            { value: 'accent', label: 'Accent colour' },
          ],
        },
      ],
    },
  ],
}
