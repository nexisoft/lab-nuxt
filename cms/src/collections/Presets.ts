// cms/src/collections/Presets.ts
// Complete starting looks. Admins manage presets; editors pick one in Site settings.
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '../access'
import { themeFields } from '../fields/theme'
import { revalidateHooks } from '../hooks/revalidate'
import { navbarFields } from '../fields/navbar'

export const Presets: CollectionConfig = {
  slug: 'presets',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'key', 'header'], group: 'Design' },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'key',
          type: 'text',
          required: true,
          unique: true,
          admin: { description: 'Short id, e.g. corporate' },
          validate: (v: unknown) => /^[a-z0-9-]+$/.test(String(v ?? '')) || 'Lowercase letters, numbers and dashes.',
        },
      ],
    },
    { name: 'description', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'header',
          type: 'select',
          required: true,
          defaultValue: 'simple',
          options: ['simple', 'centered', 'split', 'minimal'],
        },
        { name: 'footer', type: 'select', required: true, defaultValue: 'columns', options: ['columns', 'minimal'] },
      ],
    },
    { name: 'navbar', type: 'group', fields: navbarFields(true) },
    { name: 'theme', type: 'group', fields: themeFields(true) },
  ],
}
