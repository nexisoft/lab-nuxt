// cms/src/collections/Categories.ts
// Blog categories. Each one gets a page at /blog/category/<slug>.
import type { CollectionConfig } from 'payload'
import { isAuthor } from '../access'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Blog category', plural: 'Blog categories' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'sortOrder'],
    group: 'Blog',
    description: 'Each category has its own page at /blog/category/<slug>, listed once it has a post.',
  },
  access: { read: () => true, create: isAuthor, update: isAuthor, delete: isAuthor },
  defaultSort: 'sortOrder',
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    {
      name: 'description',
      type: 'textarea',
      maxLength: 200,
      admin: { description: 'One or two lines, shown on the category page and in Google.' },
    },
    {
      name: 'sortOrder',
      label: 'Order',
      type: 'number',
      admin: { position: 'sidebar', description: 'Lower comes first in the category links.' },
    },
  ],
}
