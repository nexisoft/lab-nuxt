// cms/src/collections/Campaigns.ts
// Seasonal looks (Jamhuri Day, Christmas ...): colours, banner, decoration, hero, seasonal logo.
// Unreadable colours are refused on save; "Preview" opens the site with the campaign forced on.
import type { CollectionConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { accessoryField } from '../fields/accessory'
import { image } from '../fields/image'
import { link } from '../fields/link'
import { colorField, themeFields } from '../fields/theme'
import { readableCampaign } from '../hooks/readableTheme'
import { tidyText } from '../hooks/tidyText'
import { revalidateHooks } from '../hooks/revalidate'
import { signedPreviewUrl } from '../lib/preview'

const dateTime = { date: { pickerAppearance: 'dayAndTime' as const } }

type Data = { decoration?: string } | undefined
const showFor =
  (...kinds: string[]) =>
  (data: Data) =>
    kinds.includes(data?.decoration ?? 'none')
// The middle option is the default (normal amount, normal speed, normal size).
const choice = (name: string, label: string, options: [string, string][], kinds: string[]) => ({
  name,
  label,
  type: 'select' as const,
  defaultValue: options[1]?.[0],
  options: options.map(([value, l]) => ({ value, label: l })),
  admin: { width: '25%', condition: showFor(...kinds) },
})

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
        { name: 'name', type: 'text', required: true, hooks: { beforeValidate: [tidyText] } },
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
      type: 'collapsible',
      label: 'Decoration',
      admin: { initCollapsed: false },
      fields: [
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
          admin: {
            description: 'Animated extra on every page. Hidden for visitors who ask their device for less motion.',
          },
        },
        {
          name: 'lights',
          type: 'checkbox',
          label: 'String lights under the menu',
          admin: { description: 'Twinkling bulbs hanging from the menu on every page. Works with any decoration.' },
        },
        {
          name: 'decorationOptions',
          label: false,
          type: 'group',
          admin: { condition: (data: Data) => (data?.decoration ?? 'none') !== 'none', hideGutter: true },
          fields: [
            {
              name: 'colors',
              label: 'Colours',
              type: 'array',
              maxRows: 5,
              labels: { singular: 'Colour', plural: 'Colours' },
              admin: {
                condition: showFor('confetti', 'snow'),
                description: 'Up to 5. Leave empty to use the theme colours.',
              },
              fields: [colorField('color', 'Colour', true, '100%')],
            },
            {
              type: 'row',
              fields: [
                choice(
                  'amount',
                  'Amount',
                  [
                    ['few', 'Few'],
                    ['normal', 'Normal'],
                    ['lots', 'Lots'],
                  ],
                  ['confetti', 'snow'],
                ),
                choice(
                  'speed',
                  'Speed',
                  [
                    ['slow', 'Slow'],
                    ['normal', 'Normal'],
                    ['fast', 'Fast'],
                  ],
                  ['confetti', 'snow'],
                ),
                choice(
                  'size',
                  'Flake size',
                  [
                    ['sm', 'Small'],
                    ['md', 'Normal'],
                    ['lg', 'Large'],
                  ],
                  ['snow'],
                ),
                choice(
                  'thickness',
                  'Stripe thickness',
                  [
                    ['thin', 'Thin'],
                    ['normal', 'Normal'],
                    ['thick', 'Thick'],
                  ],
                  ['flag-ribbon'],
                ),
              ],
            },
            {
              name: 'loop',
              label: 'Keep falling (instead of one burst when the page opens)',
              type: 'checkbox',
              admin: { condition: showFor('confetti') },
            },
          ],
        },
      ],
    },
    {
      name: 'announcement',
      type: 'group',
      label: 'Announcement bar',
      admin: {
        description:
          'Optional banner at the top of every page. Colours are optional: empty uses the brand colour, ' +
          'and a background on its own gets black or white text automatically.',
      },
      fields: [
        { name: 'text', type: 'text', hooks: { beforeValidate: [tidyText] } },
        link('link', 'Link'),
        {
          type: 'row',
          fields: [
            colorField('background', 'Background colour', false, '50%'),
            colorField('textColor', 'Text colour', false, '50%'),
          ],
        },
      ],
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
        image(
          'imageMobile',
          false,
          'Optional. On a slider, shown above the text on phones, best 4:3.',
          'Picture for phones',
        ),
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
      type: 'collapsible',
      label: 'Change site colours (optional)',
      admin: {
        initCollapsed: true,
        description:
          'Changes buttons, links and backgrounds across the whole site while the campaign is live. ' +
          'Leave empty to keep the normal look and use only the banner and decoration colours above.',
      },
      fields: [
        {
          name: 'theme',
          type: 'group',
          label: false,
          admin: { description: 'Only fill the colours that should change. Empty fields keep the normal look.' },
          fields: themeFields(false),
        },
      ],
    },
  ],
}
