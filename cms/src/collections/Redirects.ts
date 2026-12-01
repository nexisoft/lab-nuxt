// cms/src/collections/Redirects.ts
// Old address → new address. Editors add them by hand (e.g. after moving from an old website),
// and one is created automatically when a published page or post changes its slug.
import type { CollectionConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { revalidateHooks } from '../hooks/revalidate'

const PATH = /^\/[a-z0-9\-/._~%]*$/i

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'type', 'updatedAt'],
    group: 'Settings',
    description: 'Send visitors (and Google) from an old address to a new one, so links and rankings are kept.',
  },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'from',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Old path, e.g. /our-services' },
          validate: (v: unknown) => PATH.test(String(v ?? '')) || 'A path starting with /, e.g. /old-page',
        },
        {
          name: 'to',
          type: 'text',
          required: true,
          admin: { description: 'New path (/services) or a full https:// address.' },
          validate: (v: unknown, { siblingData }: { siblingData: { from?: string } }) => {
            const to = String(v ?? '')
            if (!PATH.test(to) && !/^https?:\/\/\S+$/.test(to)) return 'A path starting with / or an https:// address'
            if (to.replace(/\/$/, '') === String(siblingData.from ?? '').replace(/\/$/, '')) {
              return 'A page cannot redirect to itself'
            }
            return true
          },
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: '301',
          options: [
            { label: 'Moved for good (301)', value: '301' },
            { label: 'Temporary (302)', value: '302' },
          ],
        },
      ],
    },
  ],
}
