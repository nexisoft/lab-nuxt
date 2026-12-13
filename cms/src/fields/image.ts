// cms/src/fields/image.ts
import type { Field } from 'payload'

export const image = (name = 'image', required = false, description?: string, label?: string): Field => ({
  name,
  ...(label ? { label } : {}),
  type: 'upload',
  relationTo: 'media',
  required,
  admin: description ? { description } : undefined,
})
