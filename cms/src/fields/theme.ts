// cms/src/fields/theme.ts
// Theme token fields, shared by Presets (all required) and Campaigns / site overrides (all optional).
// Matches `ThemeTokens` in shared/types; font names match APPROVED_FONTS in shared/utils/theme.ts.
import type { Field } from 'payload'

export const FONT_OPTIONS = [
  'Inter',
  'DM Sans',
  'Poppins',
  'Nunito',
  'Space Grotesk',
  'Outfit',
  'Playfair Display',
  'Merriweather',
  'Lora',
  'Fraunces',
]

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
export const COLOR_ROLES: [string, string][] = [
  ['primary', 'Brand colour (buttons, links)'],
  ['primaryFg', 'Text on the brand colour'],
  ['secondary', 'Secondary'],
  ['accent', 'Accent'],
  ['bg', 'Page background'],
  ['surface', 'Light surface (cards, footer)'],
  ['fg', 'Main text'],
  ['muted', 'Muted text'],
  ['border', 'Borders'],
]

/** Hex colour with swatch, picker and text box. Also used outside themes (campaign banner, confetti). */
export const colorField = (name: string, label: string, required = false, width = '33%'): Field => ({
  name,
  label,
  type: 'text',
  required,
  // Swatch + colour picker + hex text box (src/components/ColorField.tsx).
  admin: { placeholder: '#4f46e5', width, components: { Field: '/components/ColorField#ColorField' } },
  validate: (v: unknown) => (!v && !required) || HEX.test(String(v ?? '')) || 'Use a hex colour like #4f46e5.',
})

const colorSet = (name: 'light' | 'dark', required: boolean): Field => ({
  name,
  label: name === 'light' ? 'Light mode colours' : 'Dark mode colours',
  type: 'group',
  fields: [{ type: 'row', fields: COLOR_ROLES.map(([n, l]) => colorField(n, l, required)) }],
})

const select = (name: string, options: string[], required: boolean, defaultValue?: string): Field => ({
  name,
  type: 'select',
  required,
  defaultValue: required ? defaultValue : undefined,
  options: options.map((o) => ({ label: o, value: o })),
  admin: { width: '25%' },
})

export const themeFields = (required: boolean): Field[] => [
  { name: 'colors', type: 'group', fields: [colorSet('light', required), colorSet('dark', required)] },
  {
    name: 'fonts',
    type: 'group',
    fields: [
      {
        type: 'row',
        fields: [select('heading', FONT_OPTIONS, required, 'Inter'), select('body', FONT_OPTIONS, required, 'Inter')],
      },
    ],
  },
  {
    type: 'row',
    fields: [
      select('radius', ['none', 'sm', 'md', 'lg', 'full'], required, 'md'),
      select('spacing', ['compact', 'normal', 'airy'], required, 'normal'),
      select('buttonStyle', ['solid', 'outline', 'soft', 'pill'], required, 'solid'),
      select('motion', ['none', 'subtle', 'lively'], required, 'subtle'),
    ],
  },
  {
    ...select('typography', ['standard', 'editorial'], required, 'standard'),
    admin: {
      width: '50%',
      description:
        'Editorial: larger headings at medium weight, small monospace labels in the accent colour, and *words between stars* in a heading set in italic.',
    },
  } as Field,
]
