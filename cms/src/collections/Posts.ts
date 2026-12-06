// cms/src/collections/Posts.ts
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { CodeSnippet } from '../blocks/code'
import { isAuthor, publishedOrLoggedIn } from '../access'
import { image } from '../fields/image'
import { richTextWithHtml } from '../fields/richText'
import { slugField } from '../fields/slug'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'
import { revalidateHooks } from '../hooks/revalidate'
import { seoField } from '../fields/seo'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt', '_status'], group: 'Blog' },
  access: { read: publishedOrLoggedIn, create: isAuthor, update: isAuthor, delete: isAuthor },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: { ...revalidateHooks, afterChange: [redirectOnSlugChange('/blog'), ...revalidateHooks.afterChange] },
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
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      admin: { position: 'sidebar', description: 'Shown under the post. Leave empty to show the company.' },
    },
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 300 },
    image('cover'),
    // Headings become the contents list; code blocks are highlighted by the site.
    ...richTextWithHtml('content', {
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [CodeSnippet] })],
      }),
    }),
    seoField,
  ],
}
