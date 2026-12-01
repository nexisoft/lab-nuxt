// cms/src/collections/Campaigns.ts
// Seasonal looks (Jamhuri Day, Christmas ...). M5 adds contrast validation, preview links and logo extras.
import type { CollectionConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { link } from '../fields/link'
import { themeFields } from '../fields/theme'
import { revalidateHooks } from '../hooks/revalidate'

const dateTime = { date: { pickerAppearance: 'dayAndTime' as const } }

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'startsAt', 'endsAt', 'priority'],
    group: 'Design',
    description: 'Seasonal looks that switch on and off by themselves. Times are shown in your local time zone.',
  },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: revalidateHooks,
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
      admin: { description: 'Optional: replaces the home page hero text (or adds a first slide).' },
      fields: [
        { name: 'eyebrow', type: 'text' },
        { name: 'heading', type: 'text' },
        { name: 'text', type: 'textarea' },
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
