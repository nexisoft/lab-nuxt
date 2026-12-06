// cms/src/collections/Services.ts
// One page per service at /services/<slug>, the main pages Google ranks. Matches `Service` in
// shared/types/site.ts. Every service page reads the same way: what we do, what is included,
// how it works, related work, questions and answers, then a contact prompt.
import type { CollectionConfig } from 'payload'
import { isAuthor, publishedOrLoggedIn } from '../access'
import { image } from '../fields/image'
import { richTextWithHtml } from '../fields/richText'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'
import { revalidateHooks } from '../hooks/revalidate'

const titled = (description: string, maxRows?: number) => ({
  type: 'array' as const,
  maxRows,
  admin: { description },
  fields: [
    { name: 'title', type: 'text' as const, required: true },
    { name: 'text', type: 'textarea' as const },
  ],
})

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'sortOrder', '_status'],
    group: 'Content',
    description:
      'Each service gets its own page at /services/<slug>. Publish a service only when it has real content: thin pages hurt rankings.',
  },
  access: { read: publishedOrLoggedIn, create: isAuthor, update: isAuthor, delete: isAuthor },
  versions: { drafts: true, maxPerDoc: 30 },
  defaultSort: 'sortOrder',
  hooks: { ...revalidateHooks, afterChange: [redirectOnSlugChange('/services'), ...revalidateHooks.afterChange] },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'The service as people search for it, e.g. "Tax compliance & advisory".' },
    },
    slugField(),
    {
      name: 'category',
      label: 'Group',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Services with the same group are listed together, e.g. "Accounting & Tax".',
      },
    },
    {
      name: 'sortOrder',
      label: 'Order',
      type: 'number',
      admin: {
        position: 'sidebar',
        description:
          'Lower comes first. Groups follow the order of their first service. Use 10, 20, 30 … to leave gaps.',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two lines for lists, cards and Google.' },
    },
    {
      name: 'price',
      type: 'text',
      admin: { description: 'Optional, e.g. "From KSh 65,000". Leave empty to show no price.' },
    },
    image('cover', false, 'Optional picture or screenshot under the heading.'),
    ...richTextWithHtml('body', { html: 'bodyHtml', label: 'What we do' }),
    {
      name: 'includes',
      label: 'What’s included',
      ...titled('The parts of the service, e.g. "PAYE returns", with a line each. Up to 8.', 8),
    },
    {
      name: 'steps',
      label: 'How it works',
      ...titled('How a job runs, in 3 to 5 steps.', 6),
    },
    {
      name: 'faqs',
      label: 'Questions and answers',
      type: 'array',
      admin: { description: 'Real questions clients ask. Shown in Google as an FAQ.' },
      fields: [
        { name: 'q', label: 'Question', type: 'text', required: true },
        { name: 'a', label: 'Answer', type: 'textarea', required: true },
      ],
    },
    {
      name: 'workServices',
      label: 'Related work',
      type: 'text',
      hasMany: true,
      admin: {
        description:
          'Case studies tagged with any of these services are shown. Leave empty to use this service’s title.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaHeading',
          label: 'Contact prompt heading',
          type: 'text',
          admin: { description: 'Default: "Ask about this service".' },
        },
        {
          name: 'ctaText',
          label: 'Contact prompt text',
          type: 'text',
          admin: {
            description:
              'The button opens the contact page with this service picked, if the form has an option with the same value as the slug.',
          },
        },
      ],
    },
    seoField,
  ],
}
