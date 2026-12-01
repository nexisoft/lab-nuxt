// cms/src/fields/link.ts
import type { Field } from 'payload'

/** { label, to } — `to` is a site path (/contact) or a full URL. Matches `Link` in shared/types. */
export const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  {
    name: 'to',
    type: 'text',
    required: true,
    admin: { description: 'A page path like /contact or /services#packages, or a full https:// URL.' },
  },
]

export const link = (name: string, label?: string, required = false): Field => ({
  name,
  label,
  type: 'group',
  fields: required ? linkFields : linkFields.map((f) => ({ ...f, required: false }) as Field),
})
