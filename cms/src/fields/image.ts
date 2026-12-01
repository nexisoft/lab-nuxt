// cms/src/fields/image.ts
import type { Field } from 'payload'

export const image = (name = 'image', required = false, description?: string): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  required,
  admin: description ? { description } : undefined,
})
