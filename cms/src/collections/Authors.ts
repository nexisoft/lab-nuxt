// cms/src/collections/Authors.ts
// Who writes the posts. Public profiles, kept apart from admin users so no login details are exposed.
import type { CollectionConfig } from 'payload'
import { isAuthor } from '../access'
import { image } from '../fields/image'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'Author', plural: 'Authors' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role'], group: 'Blog' },
  access: { read: () => true, create: isAuthor, update: isAuthor, delete: isAuthor },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', admin: { description: 'e.g. "Director, accounting and tax"' } },
      ],
    },
    slugField('name'),
    image('photo', false, 'Square, at least 200 × 200.'),
    { name: 'bio', type: 'textarea', maxLength: 300, admin: { description: 'Two lines under each post.' } },
    { name: 'url', label: 'Profile link', type: 'text', admin: { description: 'e.g. a LinkedIn profile.' } },
  ],
}
