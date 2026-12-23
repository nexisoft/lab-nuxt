// cms/src/blocks/index.ts
// Page-builder blocks. Each slug and field name matches a block type in shared/types/site.ts,
// so the Nuxt side can render them without guessing. Adding a block = a config here + a Vue
// component in app/components/blocks + one line in the block registry.
import type { Block, Field } from 'payload'
import { blockSettings } from '../fields/blockSettings'
import { image } from '../fields/image'
import { link, linkFields } from '../fields/link'
import { richTextWithHtml } from '../fields/richText'

const variant = (options: [string, string][], defaultValue: string): Field => ({
  name: 'variant',
  type: 'select',
  required: true,
  defaultValue,
  options: options.map(([value, label]) => ({ value, label })),
  admin: { description: 'Layout of this section.' },
})

const heading = (required = true): Field[] => [
  { name: 'eyebrow', type: 'text', admin: { description: 'Small label above the heading (optional).' } },
  { name: 'heading', type: 'text', required },
  { name: 'text', type: 'textarea' },
]

export const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    variant(
      [
        ['centered', 'Centered text'],
        ['split', 'Text + image side by side'],
        ['banner', 'Full-width image with text on top'],
        ['slider', 'Slider (2–5 slides)'],
        ['mark', 'Large text beside the brand mark, which draws itself (Site settings → Brand → Mark)'],
      ],
      'centered',
    ),
    ...heading(),
    { type: 'row', fields: [link('primaryCta', 'Main button'), link('secondaryCta', 'Second button')] },
    image('image', false, 'Used by the "side by side" and "full-width image" layouts.'),
    {
      type: 'row',
      admin: { condition: (_, s) => s?.variant === 'banner' || s?.variant === 'slider' },
      fields: [
        {
          name: 'overlay',
          type: 'number',
          min: 0,
          max: 80,
          defaultValue: 45,
          admin: { description: 'Darken the image, 0–80 %.' },
        },
        { name: 'textPosition', type: 'select', defaultValue: 'center', options: ['left', 'center'] },
        { name: 'height', type: 'select', defaultValue: 'tall', options: ['medium', 'tall', 'full'] },
        {
          name: 'autoplaySeconds',
          type: 'number',
          min: 0,
          max: 20,
          defaultValue: 6,
          admin: { description: 'Slider only. 0 = no autoplay.', condition: (_, s) => s?.variant === 'slider' },
        },
      ],
    },
    {
      name: 'showHeading',
      type: 'checkbox',
      label: 'Keep the heading on screen above every slide',
      admin: {
        condition: (_, s) => s?.variant === 'slider',
        description: 'It becomes the main heading of the page.',
      },
    },
    {
      name: 'slides',
      type: 'array',
      minRows: 1,
      maxRows: 5,
      admin: { condition: (_, s) => s?.variant === 'slider', description: 'Shown in this order.' },
      fields: [
        ...heading(),
        {
          name: 'label',
          type: 'text',
          label: 'Short name for its button',
          admin: { description: 'e.g. "Audit". Leave empty on all slides to show dots.' },
        },
        link('cta', 'Button'),
        image('image', true),
        image(
          'imageMobile',
          false,
          'Optional. Shown above the text on phones and tablets, best 4:3. Without it the image above sits behind the text.',
          'Picture for phones',
        ),
        {
          type: 'row',
          fields: [
            {
              name: 'showFrom',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Optional' },
            },
            {
              name: 'showUntil',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Optional' },
            },
          ],
        },
      ],
    },
    blockSettings,
  ],
}

export const Features: Block = {
  slug: 'features',
  fields: [
    variant(
      [
        ['cards', 'Cards'],
        ['minimal', 'Minimal'],
        ['letters', 'Large first letter (for values that spell a word)'],
        ['steps', 'Numbered steps'],
      ],
      'cards',
    ),
    ...heading(),
    { name: 'columns', type: 'select', defaultValue: '3', options: ['2', '3', '4', '5'] },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'tag', type: 'text' },
            { name: 'meta', type: 'text', admin: { description: 'e.g. "From KSh 65,000"' } },
          ],
        },
        { name: 'text', type: 'textarea', required: true },
        image('image', false, 'Optional picture at the top of the card ("Cards" layout).'),
        { name: 'bullets', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
        {
          name: 'links',
          type: 'array',
          maxRows: 6,
          fields: linkFields,
          admin: { description: 'Optional list of pages inside the card.' },
        },
        link('link', 'Link'),
      ],
    },
    blockSettings,
  ],
}

export const Stats: Block = {
  slug: 'stats',
  fields: [
    variant(
      [
        ['inline', 'Inline'],
        ['cards', 'Cards'],
      ],
      'inline',
    ),
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true },
            { name: 'label', type: 'text', required: true },
          ],
        },
      ],
    },
    blockSettings,
  ],
}

export const Testimonials: Block = {
  slug: 'testimonials',
  fields: [
    variant(
      [
        ['grid', 'Grid'],
        ['single', 'One featured quote'],
      ],
      'grid',
    ),
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', required: true },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'quote', type: 'textarea', required: true },
        {
          type: 'row',
          fields: [
            { name: 'author', type: 'text', required: true },
            { name: 'role', type: 'text' },
          ],
        },
      ],
    },
    blockSettings,
  ],
}

export const Cta: Block = {
  slug: 'cta',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    variant(
      [
        ['banner', 'Banner'],
        ['centered', 'Centered'],
        ['statement', 'Very large heading (for the end of a page)'],
      ],
      'banner',
    ),
    {
      name: 'heading',
      type: 'text',
      required: true,
      admin: { description: 'Put *stars* around words to set them in italics, e.g. "Tell us what *you need.*"' },
    },
    { name: 'text', type: 'textarea' },
    link('cta', 'Button', true),
    {
      type: 'row',
      fields: [
        {
          name: 'whatsapp',
          label: 'Add a WhatsApp button',
          type: 'checkbox',
          admin: { description: 'Needs a WhatsApp number in Site settings → Contact.' },
        },
        {
          name: 'showContact',
          label: 'Show phone, email and hours',
          type: 'checkbox',
          admin: { description: 'From Site settings → Contact, under the buttons.' },
        },
      ],
    },
    blockSettings,
  ],
}

export const RichText: Block = {
  slug: 'richText',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [
    variant(
      [
        ['narrow', 'Narrow'],
        ['wide', 'Wide'],
      ],
      'narrow',
    ),
    { name: 'heading', type: 'text' },
    ...richTextWithHtml(),
    blockSettings,
  ],
}

export const Team: Block = {
  slug: 'team',
  fields: [
    variant([['grid', 'Grid']], 'grid'),
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    {
      name: 'duotone',
      label: 'Tint photos in the brand colour',
      type: 'checkbox',
      admin: { description: 'Makes photos taken in different places look like one set.' },
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'role', type: 'text', required: true },
            {
              name: 'initials',
              type: 'text',
              required: true,
              maxLength: 3,
              admin: { description: 'Shown when there is no photo.' },
            },
          ],
        },
        { name: 'bio', type: 'textarea' },
        image('photo', false, 'Optional. A portrait, at least 400 px wide.'),
      ],
    },
    blockSettings,
  ],
}

export const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    variant(
      [
        ['accordion', 'Accordion'],
        ['two-column', 'Two columns'],
      ],
      'accordion',
    ),
    { name: 'heading', type: 'text', required: true },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'q', label: 'Question', type: 'text', required: true },
        { name: 'a', label: 'Answer', type: 'textarea', required: true },
      ],
    },
    blockSettings,
  ],
}

const formField = (required: boolean, description: string): Field => ({
  name: 'form',
  type: 'relationship',
  relationTo: 'forms',
  required,
  admin: { description },
})

export const Contact: Block = {
  slug: 'contact',
  labels: { singular: 'Contact details + form', plural: 'Contact details + forms' },
  fields: [
    variant([['split', 'Details + form']], 'split'),
    ...heading(),
    formField(false, 'The form shown next to the contact details (Content → Forms). Leave empty for details only.'),
    blockSettings,
  ],
}

export const FormSection: Block = {
  slug: 'form',
  labels: { singular: 'Form', plural: 'Forms' },
  fields: [
    variant(
      [
        ['card', 'Form in a card'],
        ['plain', 'Plain'],
      ],
      'card',
    ),
    ...heading(false),
    formField(true, 'Which form to show. Build forms under Content → Forms.'),
    blockSettings,
  ],
}

export const Newsletter: Block = {
  slug: 'newsletter',
  labels: { singular: 'Newsletter signup', plural: 'Newsletter signups' },
  fields: [
    variant(
      [
        ['banner', 'Banner on the brand colour'],
        ['inline', 'Plain'],
      ],
      'banner',
    ),
    ...heading(),
    {
      name: 'buttonLabel',
      type: 'text',
      defaultValue: 'Subscribe',
      admin: { description: 'People get an email to confirm before they are added.' },
    },
    blockSettings,
  ],
}

export const ImageBanner: Block = {
  slug: 'imageBanner',
  labels: { singular: 'Image banner', plural: 'Image banners' },
  fields: [
    variant(
      [
        ['full', 'Full width'],
        ['contained', 'Inside the page width'],
      ],
      'full',
    ),
    image('image', true),
    { name: 'heading', type: 'text' },
    { name: 'text', type: 'textarea' },
    link('link', 'Link'),
    { name: 'overlay', type: 'number', min: 0, max: 80, defaultValue: 40 },
    blockSettings,
  ],
}

export const Countdown: Block = {
  slug: 'countdown',
  labels: { singular: 'Countdown', plural: 'Countdowns' },
  fields: [
    variant(
      [
        ['banner', 'Banner on the brand colour'],
        ['inline', 'Plain'],
      ],
      'banner',
    ),
    ...heading(),
    {
      type: 'row',
      fields: [
        {
          name: 'target',
          label: 'Count down to',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'hideWhenEnded',
          label: 'Hide this section once the date passes',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'endedText',
      type: 'text',
      admin: { description: 'Shown instead of the clock afterwards, e.g. "We are open!"' },
    },
    link('cta', 'Button'),
    blockSettings,
  ],
}

export const CaseStudiesSection: Block = {
  slug: 'caseStudies',
  labels: { singular: 'Case studies', plural: 'Case studies' },
  fields: [
    ...heading(),
    {
      type: 'row',
      fields: [
        {
          name: 'show',
          type: 'select',
          defaultValue: 'featured',
          options: [
            { label: 'Featured (ticked in each case study)', value: 'featured' },
            { label: 'Newest', value: 'latest' },
          ],
        },
        { name: 'limit', label: 'How many', type: 'number', defaultValue: 3, min: 1, max: 9 },
      ],
    },
    link('link', 'Link under the cards, e.g. "All work" → /work'),
    blockSettings,
  ],
}

export const ServicesSection: Block = {
  slug: 'services',
  labels: { singular: 'Services', plural: 'Services' },
  fields: [
    variant(
      [
        ['rows', 'Rows split by lines'],
        ['cards', 'Cards'],
        ['tabs', 'One group at a time, in tabs'],
      ],
      'rows',
    ),
    ...heading(),
    {
      name: 'category',
      label: 'Only this group',
      type: 'text',
      admin: { description: 'e.g. "Accounting & Tax". Leave empty for all services, under their group headings.' },
    },
    {
      name: 'groupLines',
      label: 'A line about each group',
      type: 'array',
      admin: {
        condition: (_, s) => s?.variant === 'tabs',
        description: 'Shown beside the group’s services. Without a line, the group’s name is shown.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'group',
              type: 'text',
              required: true,
              admin: { description: 'The group’s name, exactly as on the services.' },
            },
            { name: 'text', type: 'text', required: true, admin: { description: 'One sentence.' } },
          ],
        },
      ],
    },
    link('link', 'Link under the list, e.g. "All services" → /services'),
    blockSettings,
  ],
}

export const ProductsSection: Block = {
  slug: 'products',
  labels: { singular: 'Products', plural: 'Products' },
  fields: [
    variant(
      [
        ['rows', 'Rows with a live preview'],
        ['cards', 'Cards'],
      ],
      'rows',
    ),
    ...heading(),
    {
      name: 'limit',
      label: 'How many',
      type: 'number',
      min: 1,
      max: 12,
      admin: { description: 'Leave empty to show every published product, in their order.' },
    },
    link('link', 'Link under the list, e.g. "All products" → /products'),
    blockSettings,
  ],
}

export const PostsSection: Block = {
  slug: 'posts',
  labels: { singular: 'Latest posts', plural: 'Latest posts' },
  fields: [
    ...heading(),
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Only this category',
          type: 'text',
          admin: { description: 'The category’s slug, e.g. "engineering". Leave empty for all posts.' },
        },
        { name: 'limit', label: 'How many', type: 'number', defaultValue: 3, min: 1, max: 9 },
      ],
    },
    link('link', 'Link under the list, e.g. "All posts" → /blog'),
    blockSettings,
  ],
}

export const Logos: Block = {
  slug: 'logos',
  labels: { singular: 'Logos or names', plural: 'Logos or names' },
  fields: [
    variant(
      [
        ['marquee', 'Moving strip'],
        ['row', 'Still row'],
      ],
      'marquee',
    ),
    {
      name: 'heading',
      label: 'Line above the logos',
      type: 'text',
      admin: { description: 'e.g. "Some of the businesses we work with" or "Industries we serve".' },
    },
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'mono',
      options: [
        { value: 'mono', label: 'All in one colour (logos need a see-through background)' },
        { value: 'original', label: 'Their own colours' },
      ],
    },
    {
      name: 'items',
      label: 'Logos',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 24,
      labels: { singular: 'Logo', plural: 'Logos' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { description: 'Read out by screen readers.' } },
            {
              name: 'size',
              type: 'select',
              defaultValue: 'medium',
              options: ['small', 'medium', 'large'],
              admin: { description: 'Wide wordmarks look right smaller, square marks larger.' },
            },
          ],
        },
        image(
          'image',
          false,
          'PNG or SVG with a see-through background, trimmed close to the logo. Leave empty to show the name in bold instead.',
        ),
        { name: 'url', label: 'Web address (optional)', type: 'text', admin: { description: 'Opens in a new tab.' } },
      ],
    },
    blockSettings,
  ],
}

export const Divider: Block = {
  slug: 'divider',
  labels: { singular: 'Line between sections', plural: 'Lines between sections' },
  fields: [
    variant(
      [
        ['swoosh', 'Curved line that draws itself'],
        ['wave', 'Second curve that draws itself'],
        ['line', 'Straight hairline'],
      ],
      'swoosh',
    ),
  ],
}

export const PayeCalculator: Block = {
  slug: 'payeCalculator',
  labels: { singular: 'PAYE calculator', plural: 'PAYE calculators' },
  admin: { group: 'Tools' },
  fields: [
    variant([['standard', 'Calculator with the working beside it']], 'standard'),
    ...heading(false),
    {
      type: 'row',
      fields: [
        link('link', 'Main button, e.g. "Run payroll with NexiHR"'),
        link('secondLink', 'Second button, e.g. "Our tax services"'),
      ],
    },
    blockSettings,
  ],
}

export const TaxDeadlines: Block = {
  slug: 'taxDeadlines',
  labels: { singular: 'Tax deadlines', plural: 'Tax deadlines' },
  admin: { group: 'Tools' },
  fields: [
    variant([['standard', 'Next deadline, then month by month']], 'standard'),
    ...heading(false),
    {
      name: 'months',
      label: 'Months ahead',
      type: 'number',
      min: 1,
      max: 24,
      defaultValue: 12,
      admin: { description: 'The rules are in Settings → Tax tools → Deadlines.' },
    },
    link('link', 'Link under the list, e.g. "Our tax services"'),
    blockSettings,
  ],
}

export const pageBlocks: Block[] = [
  Hero,
  Features,
  Stats,
  Testimonials,
  Cta,
  RichText,
  Team,
  Faq,
  Contact,
  ImageBanner,
  Countdown,
  FormSection,
  Newsletter,
  CaseStudiesSection,
  ServicesSection,
  PostsSection,
  ProductsSection,
  Logos,
  Divider,
  PayeCalculator,
  TaxDeadlines,
]
