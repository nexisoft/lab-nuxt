// cms/src/collections/Products.ts
// Software the company makes and sells, one page each at /products/<slug>. Matches `Product` in
// shared/types/site.ts. A product page reads: the name and main button, a live preview, what it
// does, features, a list (modules or business types), how to start, questions, then a contact
// prompt. The preview is built from the text entered here, not from a screenshot.
import type { CollectionConfig } from 'payload'
import { isAuthor, publishedOrLoggedIn } from '../access'
import { image } from '../fields/image'
import { link } from '../fields/link'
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

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'sortOrder', '_status'],
    group: 'Content',
    description: 'Each product gets its own page at /products/<slug> and a row in the Products section.',
  },
  access: { read: publishedOrLoggedIn, create: isAuthor, update: isAuthor, delete: isAuthor },
  versions: { drafts: true, maxPerDoc: 30 },
  defaultSort: 'sortOrder',
  hooks: { ...revalidateHooks, afterChange: [redirectOnSlugChange('/products'), ...revalidateHooks.afterChange] },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true },
    slugField(),
    {
      name: 'category',
      label: 'Kind',
      type: 'text',
      admin: { position: 'sidebar', description: 'Shown above the name, e.g. "HR & payroll".' },
    },
    {
      name: 'sortOrder',
      label: 'Order',
      type: 'number',
      admin: { position: 'sidebar', description: 'Lower comes first. Use 10, 20, 30 … to leave gaps.' },
    },
    image('logo', false, 'Optional. A square mark works best.'),
    {
      name: 'tagline',
      type: 'text',
      required: true,
      maxLength: 90,
      admin: { description: 'One line for menus and cards, e.g. "HR and payroll for East African organisations".' },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'Two or three lines for the product row, the top of the page and Google.' },
    },
    {
      name: 'facts',
      type: 'text',
      hasMany: true,
      maxRows: 4,
      admin: { description: 'Short facts shown as tags, e.g. "14-day free trial". Up to 4.' },
    },
    // e.g. "Request a demo" → https://… ; addresses outside the site open in a new tab.
    link('link', 'Main button'),
    image(
      'screenshot',
      false,
      'Optional. A picture of the product on screen, about 16:10, with made-up figures (never real client data). When there is one, it shows instead of the live preview below.',
      'Screen picture',
    ),
    {
      name: 'preview',
      label: 'Live preview',
      type: 'group',
      admin: {
        description:
          'A small working picture of the product, drawn from this text and labelled "Demo data". Each screen is a tab. Use made-up figures, never real client data.',
      },
      fields: [
        {
          name: 'tabsLabel',
          label: 'What the tabs switch between',
          type: 'text',
          admin: { description: 'Read out by screen readers, e.g. "Business type" or "NexiHR screens".' },
        },
        {
          name: 'screens',
          type: 'array',
          maxRows: 5,
          labels: { singular: 'Screen', plural: 'Screens' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'tab', type: 'text', required: true, admin: { description: 'e.g. "Payroll".' } },
                { name: 'title', type: 'text', admin: { description: 'e.g. "December 2026 payroll".' } },
                { name: 'note', type: 'text', admin: { description: 'e.g. "48 employees".' } },
              ],
            },
            {
              name: 'figures',
              type: 'array',
              maxRows: 4,
              admin: { description: 'Figures in boxes. Two or four look best.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'value', type: 'text', required: true },
                  ],
                },
              ],
            },
            {
              name: 'rows',
              type: 'array',
              maxRows: 6,
              admin: { description: 'Lines under the figures. The badge is optional, e.g. "Ready".' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'value', type: 'text', required: true },
                    { name: 'badge', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    ...richTextWithHtml('body', { html: 'bodyHtml', label: 'What it does' }),
    { name: 'features', ...titled('The main features, with a line each. Up to 9.', 9) },
    {
      type: 'row',
      fields: [
        {
          name: 'listTitle',
          label: 'List heading',
          type: 'text',
          admin: { description: 'e.g. "Modules" or "Business types".' },
        },
        {
          name: 'list',
          type: 'text',
          hasMany: true,
          admin: { description: 'Short names shown as tags, e.g. "Payroll", "Leave".' },
        },
      ],
    },
    { name: 'steps', label: 'How to start', ...titled('From first contact to using it, in 3 to 5 steps.', 6) },
    {
      name: 'faqs',
      label: 'Questions and answers',
      type: 'array',
      fields: [
        { name: 'q', label: 'Question', type: 'text', required: true },
        { name: 'a', label: 'Answer', type: 'textarea', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaHeading',
          label: 'Contact prompt heading',
          type: 'text',
          admin: { description: 'Default: "Questions about <name>?"' },
        },
        {
          name: 'ctaText',
          label: 'Contact prompt text',
          type: 'text',
          admin: {
            description:
              'The button opens the contact page with this product picked, if the form has an option with the same value as the slug.',
          },
        },
      ],
    },
    seoField,
  ],
}
