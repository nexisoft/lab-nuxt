// cms/src/fields/seo.ts
// SEO group for pages and posts, using the official Payload SEO plugin's fields: a checklist,
// character counters, "auto-fill" buttons and a Google result preview.
// Field names (title, description, image, noindex) match `PageSeo` in shared/types/site.ts.
import type { Field } from 'payload'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const seoField: Field = {
  name: 'seo',
  label: 'SEO',
  type: 'group',
  admin: { description: 'How this page appears in Google and when shared on WhatsApp, Facebook, LinkedIn or X.' },
  fields: [
    OverviewField({ titlePath: 'seo.title', descriptionPath: 'seo.description', imagePath: 'seo.image' }),
    MetaTitleField({ hasGenerateFn: true }),
    MetaDescriptionField({ hasGenerateFn: true }),
    MetaImageField({
      relationTo: 'media',
      overrides: { admin: { description: 'Share image, 1200 × 630. Defaults to the first hero image.' } },
    }),
    PreviewField({ hasGenerateFn: true, titlePath: 'seo.title', descriptionPath: 'seo.description' }),
    { name: 'noindex', type: 'checkbox', label: 'Hide from Google (and leave out of the sitemap)' },
  ],
}
