// cms/src/globals/SiteSettings.ts
import type { GlobalConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { link, linkFields } from '../fields/link'
import { contactField } from '../fields/contact'
import { navbarFields } from '../fields/navbar'
import { image } from '../fields/image'
import { markField } from '../fields/mark'
import { themeFields } from '../fields/theme'
import { readableSiteSettings } from '../hooks/readableTheme'
import { revalidateGlobal } from '../hooks/revalidate'
import { tidyText } from '../hooks/tidyText'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isEditor },
  hooks: { beforeChange: [readableSiteSettings], afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            {
              name: 'brand',
              type: 'group',
              fields: [
                // Extra spaces are removed on save: the name appears in titles, menus and search results.
                { name: 'name', type: 'text', required: true, hooks: { beforeValidate: [tidyText] } },
                { name: 'tagline', type: 'text', required: true, hooks: { beforeValidate: [tidyText] } },
                { name: 'description', type: 'textarea', required: true },
                {
                  type: 'row',
                  fields: [
                    image('logo', false, 'Optional. Without a logo, the first letter of the name is shown.'),
                    image('logoOnDark', false, 'Light version for dark mode and transparent menus over photos.'),
                    image('favicon', false, 'Browser tab icon: a square PNG or SVG, at least 512 px.'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    image(
                      'appIcon',
                      false,
                      'Phone home-screen icon: a square PNG, 512 × 512 px. Also used on iPhones. Optional.',
                    ),
                    image(
                      'appIconMaskable',
                      false,
                      'Optional Android version with the logo in the middle 80%, so it can be cropped to a circle.',
                    ),
                  ],
                },
                {
                  name: 'showName',
                  label: 'Show the name next to the logo',
                  type: 'checkbox',
                  defaultValue: true,
                },
                markField,
              ],
            },
            contactField,
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Look',
          fields: [
            {
              name: 'preset',
              type: 'relationship',
              relationTo: 'presets',
              required: true,
              admin: { description: 'The starting look.' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'header',
                  label: 'Navbar layout',
                  type: 'select',
                  options: [
                    { label: 'As preset', value: 'preset' },
                    ...['simple', 'centered', 'split', 'minimal'].map((v) => ({ label: v, value: v })),
                  ],
                  defaultValue: 'preset',
                },
                {
                  name: 'footer',
                  label: 'Footer layout',
                  type: 'select',
                  options: [
                    { label: 'As preset', value: 'preset' },
                    { label: 'columns', value: 'columns' },
                    { label: 'minimal', value: 'minimal' },
                  ],
                  defaultValue: 'preset',
                },
              ],
            },
            { name: 'navbar', type: 'group', label: 'Navbar options', fields: navbarFields(false) },
            {
              name: 'themeOverrides',
              type: 'group',
              admin: { description: 'Change only what should differ from the preset.' },
              fields: themeFields(false),
            },
          ],
        },
        {
          label: 'Marketing',
          fields: [
            {
              name: 'newsletter',
              type: 'group',
              fields: [
                {
                  name: 'requireConfirmation',
                  label: 'Ask new subscribers to confirm by email (recommended)',
                  type: 'checkbox',
                  defaultValue: true,
                  admin: {
                    description:
                      'On: people get a link and are added only after clicking it. That keeps out typos, bots and ' +
                      'people signed up by someone else, and proves consent. Off: added at once, with a welcome email ' +
                      'that has an unsubscribe link.',
                  },
                },
                {
                  name: 'footerSignup',
                  label: 'Newsletter signup in the footer',
                  type: 'checkbox',
                  defaultValue: false,
                },
                {
                  type: 'row',
                  admin: { condition: (_, s) => Boolean(s?.footerSignup) },
                  fields: [
                    { name: 'heading', type: 'text', defaultValue: 'Get our news' },
                    { name: 'text', type: 'text', defaultValue: 'Occasional updates. No spam, unsubscribe any time.' },
                  ],
                },
              ],
            },
            {
              name: 'tracking',
              type: 'group',
              label: 'Tracking (needs visitor consent)',
              admin: {
                description:
                  'Adding any of these shows a cookie banner automatically; the scripts load only after a visitor accepts. ' +
                  'Visit counts without cookies (Umami) are set up by your developer and need no banner.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'googleAnalyticsId',
                      label: 'Google Analytics ID',
                      type: 'text',
                      admin: { placeholder: 'G-XXXXXXXXXX' },
                      validate: (v: unknown) => !v || /^G-[A-Z0-9]{4,}$/.test(String(v)) || 'Looks like G-XXXXXXXXXX',
                    },
                    {
                      name: 'metaPixelId',
                      label: 'Meta (Facebook) Pixel ID',
                      type: 'text',
                      validate: (v: unknown) => !v || /^\d{6,20}$/.test(String(v)) || 'Numbers only',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: false,
              fields: [
                image('shareImage', false, 'Shown when a page is shared and has no image of its own. 1200 × 630 px.'),
                {
                  name: 'organizationType',
                  label: 'Type of business (for Google)',
                  type: 'select',
                  defaultValue: 'Organization',
                  options: [
                    { label: 'Company / organisation', value: 'Organization' },
                    { label: 'Local business (shop, restaurant, hotel, clinic)', value: 'LocalBusiness' },
                    { label: 'Professional service (agency, law firm, consultancy)', value: 'ProfessionalService' },
                    { label: 'Non-profit / NGO', value: 'NGO' },
                    { label: 'School or training', value: 'EducationalOrganization' },
                  ],
                },
                {
                  name: 'googleVerification',
                  label: 'Google Search Console verification code',
                  type: 'text',
                  admin: { description: 'Only the content="…" value of the meta tag Google gives you.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Menus',
          fields: [
            link('cta', 'Navbar button', true),
            {
              name: 'nav',
              label: 'Main menu',
              type: 'array',
              admin: {
                description:
                  'Keep it to about five items. Dropdowns lay themselves out: a list, a list with descriptions, or columns when an entry has links of its own.',
              },
              fields: [
                { type: 'row', fields: linkFields },
                {
                  name: 'children',
                  label: 'Dropdown links',
                  type: 'array',
                  fields: [
                    { type: 'row', fields: linkFields },
                    {
                      name: 'description',
                      type: 'text',
                      admin: { description: 'Optional one line under the link, e.g. "HR and payroll software".' },
                    },
                    {
                      // Not "children": Postgres can't nest two lists with the same name.
                      name: 'links',
                      label: 'Links in this column',
                      type: 'array',
                      admin: {
                        description:
                          'Optional. Adding links here turns this entry into a column heading, as for a big Services menu.',
                      },
                      fields: [{ type: 'row', fields: linkFields }],
                    },
                  ],
                },
                {
                  name: 'allLabel',
                  label: 'Last line of the dropdown',
                  type: 'text',
                  admin: {
                    description: 'Optional, e.g. "All products". It links to this menu item’s own page.',
                    condition: (_, sibling) => Boolean(sibling?.children?.length),
                  },
                },
              ],
            },
            {
              name: 'footerLinks',
              type: 'group',
              fields: (['company', 'resources', 'legal'] as const).map((name) => ({
                name,
                type: 'array' as const,
                fields: [{ type: 'row' as const, fields: linkFields }],
              })),
            },
          ],
        },
      ],
    },
  ],
}
