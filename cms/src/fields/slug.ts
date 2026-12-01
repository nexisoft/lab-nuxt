// cms/src/fields/slug.ts
import type { Field } from 'payload'

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** URL slug, filled from `title` when left empty. `home` is the home page. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Part of the URL. "home" is the home page.' },
  validate: (v: unknown) =>
    /^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(String(v ?? '')) || 'Lowercase letters, numbers, dashes and / only.',
  hooks: {
    beforeValidate: [({ value, data }) => (value ? slugify(String(value)) : slugify(String(data?.[from] ?? '')))],
  },
})
