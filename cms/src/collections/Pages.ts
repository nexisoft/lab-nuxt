// cms/src/collections/Pages.ts
import type { CollectionConfig } from 'payload'
import { isEditor, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Content',
  },
  access: { read: publishedOrLoggedIn, create: isEditor, update: isEditor, delete: isEditor },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 50 },
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'blocks',
      label: 'Page sections',
      type: 'blocks',
      blocks: pageBlocks,
      admin: { initCollapsed: true },
    },
    {
      // Replaced by the Payload SEO plugin in M6.
      name: 'seo',
      type: 'group',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'title', type: 'text', admin: { description: 'Defaults to the page title.' } },
        { name: 'description', type: 'textarea', maxLength: 300 },
        { name: 'noindex', type: 'checkbox', label: 'Hide from Google' },
      ],
    },
  ],
}
