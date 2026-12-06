// cms/src/collections/Media.ts
// Images. Sizes are generated once on upload, so the site never resizes on the fly for these.
import type { CollectionConfig } from 'payload'
import { anyone, isAuthor } from '../access'

const WEBP = { format: 'webp' as const, options: { quality: 80 } }

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: { read: anyone, create: isAuthor, update: isAuthor, delete: isAuthor },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    focalPoint: true,
    // WebP copies at four widths; the site lists them in srcset so each screen downloads the
    // smallest that is sharp enough. Uploads smaller than a width skip that size. SVGs are not resized.
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: WEBP },
      { name: 'card', width: 800, formatOptions: WEBP },
      { name: 'medium', width: 1280, formatOptions: WEBP },
      { name: 'hero', width: 1920, formatOptions: WEBP },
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
