// cms/src/collections/Posts.ts
import type { CollectionConfig } from 'payload'
import { isAuthor, publishedOrLoggedIn } from '../access'
import { image } from '../fields/image'
import { richTextWithHtml } from '../fields/richText'
import { slugField } from '../fields/slug'
import { revalidateHooks } from '../hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'publishedAt', '_status'], group: 'Content' },
  access: { read: publishedOrLoggedIn, create: isAuthor, update: isAuthor, delete: isAuthor },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 300 },
    image('cover'),
    ...richTextWithHtml(),
  ],
}
