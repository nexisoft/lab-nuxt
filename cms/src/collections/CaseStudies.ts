// cms/src/collections/CaseStudies.ts
// Case studies, shown at /work and /work/<slug>. Matches `CaseStudy` in shared/types/site.ts.
// The sections follow one format, so every case study reads the same way: challenge, what we built,
// how it works, the result, behind the build.
import type { CollectionConfig } from 'payload'
import { isAuthor, publishedOrLoggedIn } from '../access'
import { image } from '../fields/image'
import { richTextWithHtml } from '../fields/richText'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { redirectOnSlugChange } from '../hooks/redirectOnSlugChange'
import { revalidateHooks } from '../hooks/revalidate'

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  labels: { singular: 'Case study', plural: 'Case studies' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'industry', '_status'],
    group: 'Content',
    description: 'Shown at /work. Each one follows the same format; empty sections are left out.',
  },
  access: { read: publishedOrLoggedIn, create: isAuthor, update: isAuthor, delete: isAuthor },
  versions: { drafts: true, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: { ...revalidateHooks, afterChange: [redirectOnSlugChange('/work'), ...revalidateHooks.afterChange] },
  fields: [
    {
      name: 'title',
      label: 'Headline',
      type: 'text',
      required: true,
      admin: { description: 'What you built, in one line, e.g. "One system for projects, lab testing and billing".' },
    },
    slugField(),
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'Featured',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'Shown in "Case studies" blocks set to Featured.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'client',
          type: 'text',
          required: true,
          admin: { description: 'Or a description, if they prefer not to be named: "A Mombasa container yard".' },
        },
        image('clientLogo', false, 'Optional. Only with the client’s permission.'),
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'industry', type: 'text', required: true, admin: { description: 'One, e.g. Logistics.' } },
        {
          name: 'services',
          type: 'text',
          hasMany: true,
          admin: { description: 'e.g. Custom software. Used for the filters at /work.' },
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two lines for cards and Google.' },
    },
    image('cover', false, 'Main screenshot. Use the same browser size for every case study (1600 × 1000).'),
    {
      name: 'facts',
      label: 'Key facts',
      type: 'array',
      maxRows: 4,
      admin: {
        description: 'Up to four. Results where you have them (hours saved), honest scope where not (13 modules).',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', admin: { description: 'Optional number, e.g. 13' } },
            { name: 'label', type: 'text', required: true, admin: { description: 'e.g. modules' } },
          ],
        },
      ],
    },
    ...richTextWithHtml('challenge', { html: 'challengeHtml', label: 'The challenge' }),
    ...richTextWithHtml('solution', { html: 'solutionHtml', label: 'What we built' }),
    {
      name: 'gallery',
      label: 'Screenshots',
      type: 'array',
      fields: [image('image', true), { name: 'caption', type: 'text' }],
    },
    {
      name: 'steps',
      label: 'How it works',
      type: 'array',
      admin: { description: 'The main workflow in a few steps, e.g. Intake → Testing → Sign-off → Published.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    ...richTextWithHtml('result', { html: 'resultHtml', label: 'The result', required: false }),
    {
      name: 'quote',
      label: 'Client quote',
      type: 'group',
      admin: { description: 'Optional. Real words from the client, with their permission.' },
      fields: [
        { name: 'text', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text' },
            { name: 'role', type: 'text' },
          ],
        },
      ],
    },
    {
      name: 'role',
      label: 'Our role',
      type: 'text',
      admin: { description: 'e.g. "Designed, built, hosted and supported since 2025".' },
    },
    { name: 'stack', label: 'Technologies', type: 'text', hasMany: true },
    {
      name: 'website',
      label: 'Live address (optional)',
      type: 'text',
      admin: { description: 'Only if the system or site is public.' },
    },
    seoField,
  ],
}
