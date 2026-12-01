// cms/src/collections/Pages.ts
import type { CollectionConfig } from 'payload'
import { isEditor, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks'
import { slugField } from '../fields/slug'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'
import { revalidateHooks } from '../hooks/revalidate'
import { seoField } from '../fields/seo'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Content',
  },
  access: { read: publishedOrLoggedIn, create: isEditor, update: isEditor, delete: isEditor },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 50 },
  hooks: { ...revalidateHooks, afterChange: [redirectOnSlugChange(''), ...revalidateHooks.afterChange] },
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
    seoField,
  ],
}
