// cms/src/collections/Media.ts
// Images. Sizes are generated once on upload, so the site never resizes on the fly for these.
import type { CollectionConfig } from 'payload'
import { anyone, isAuthor } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: { read: anyone, create: isAuthor, update: isAuthor, delete: isAuthor },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'card', width: 800 },
      { name: 'hero', width: 1920 },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      label: 'Description for screen readers and Google',
      type: 'text',
      required: true,
      admin: { description: 'Describe what the image shows. Write "decorative" if it adds nothing.' },
    },
  ],
}
