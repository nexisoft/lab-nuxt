// cms/src/collections/Media.ts
// Images. Sizes are generated once on upload, so the site never resizes on the fly for these.
import type { CollectionConfig } from 'payload'
import { anyone, isAuthor } from '../access'

const WEBP = { format: 'webp' as const, options: { quality: 80 } }

/**
 * Browsers (and a CDN, if one is put in front) keep an image for a day, then show the kept copy for
 * up to a week while fetching a fresh one. Not "immutable": a file replaced under the same name
 * shows up within a day.
 */
export const MEDIA_CACHE_CONTROL = 'public, max-age=86400, stale-while-revalidate=604800'

/** Adds MEDIA_CACHE_CONTROL to file responses (they carry a Content-Type), not to error responses. */
export const mediaResponseHeaders = ({ headers }: { headers: Headers }): Headers => {
  if (headers.has('Content-Type')) headers.set('Cache-Control', MEDIA_CACHE_CONTROL)
  return headers
}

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
    modifyResponseHeaders: mediaResponseHeaders,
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
