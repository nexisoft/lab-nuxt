// cms/src/collections/Campaigns.ts
// Seasonal looks (Jamhuri Day, Christmas ...): colours, banner, decoration, hero, seasonal logo.
// Unreadable colours are refused on save; "Preview" opens the site with the campaign forced on.
import type { CollectionConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { accessoryField } from '../fields/accessory'
import { image } from '../fields/image'
import { link } from '../fields/link'
import { themeFields } from '../fields/theme'
import { readableCampaign } from '../hooks/readableTheme'
import { revalidateHooks } from '../hooks/revalidate'
import { signedPreviewUrl } from '../lib/preview'

const dateTime = { date: { pickerAppearance: 'dayAndTime' as const } }

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'startsAt', 'endsAt', 'priority'],
    group: 'Design',
    description: 'Seasonal looks that switch on and off by themselves. Times are shown in your local time zone.',
    // Works for drafts and future dates too: the link forces this campaign on. Valid for 24 hours.
    preview: (doc) => (doc.id ? signedPreviewUrl('/', { campaign: String(doc.id) }) : null),
  },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: { ...revalidateHooks, beforeChange: [readableCampaign] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'draft',
          options: [
            { label: 'Draft (never live)', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
        },
        {
          name: 'priority',
          type: 'number',
          required: true,
          defaultValue: 10,
          admin: { description: 'Higher wins when two overlap.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', type: 'date', required: true, admin: dateTime },
        { name: 'endsAt', type: 'date', required: true, admin: dateTime },
        { name: 'recurringYearly', type: 'checkbox', label: 'Repeat every year', defaultValue: true },
      ],
    },
    {
      name: 'decoration',
      type: 'select',
      defaultValue: 'none',
      options: [
        { label: 'None', value: 'none' },
        { label: 'Kenyan flag ribbon', value: 'flag-ribbon' },
        { label: 'Snow', value: 'snow' },
        { label: 'Confetti', value: 'confetti' },
      ],
    },
    {
      name: 'announcement',
      type: 'group',
      admin: { description: 'Optional banner at the top of every page.' },
      fields: [{ name: 'text', type: 'text' }, link('link', 'Link')],
    },
    {
      name: 'hero',
      type: 'group',
      label: 'Home page hero',
      admin: {
        description:
          'Optional. On a slider this becomes an extra first slide; on other heroes it replaces the text (and image).',
      },
      fields: [
        { name: 'eyebrow', type: 'text' },
        { name: 'heading', type: 'text' },
        { name: 'text', type: 'textarea' },
        image('image', false, "Optional. Without one, the first slide's image is reused."),
        link('cta', 'Button'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Seasonal logo',
      admin: { initCollapsed: false },
      fields: [
        accessoryField,
        {
          type: 'row',
          fields: [
            image('logo', false, 'Optional: a seasonal version of the logo.'),
            image('logoOnDark', false, 'Light version for dark mode and photos.'),
            image('favicon', false, 'Optional: browser tab icon (square PNG or SVG).'),
          ],
        },
      ],
    },
    {
      name: 'theme',
      type: 'group',
      admin: { description: 'Only fill the colours that should change. Empty fields keep the normal look.' },
      fields: themeFields(false),
    },
  ],
}
