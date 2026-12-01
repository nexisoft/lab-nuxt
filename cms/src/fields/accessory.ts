// cms/src/fields/accessory.ts
// Seasonal item on the logo. Matches `LogoAccessory` in shared/types/site.ts.
import type { Field } from 'payload'

const shown = (_: unknown, s: { kind?: string } | undefined) => Boolean(s?.kind && s.kind !== 'none')

export const accessoryField: Field = {
  name: 'accessory',
  label: 'Logo accessory',
  type: 'group',
  admin: { description: 'Something seasonal on the logo. Use Preview to check how it sits, then nudge it.' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          label: 'Item',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Santa hat', value: 'santa-hat' },
            { label: 'Snow cap', value: 'snow-cap' },
            { label: 'Kenyan flag pin', value: 'flag-pin' },
            { label: 'Party hat', value: 'party-hat' },
            { label: 'Crescent and star', value: 'crescent' },
          ],
        },
        {
          name: 'corner',
          type: 'select',
          defaultValue: 'top-left',
          options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
          admin: { condition: shown },
        },
        {
          name: 'size',
          type: 'select',
          defaultValue: 'md',
          options: [
            { label: 'Small', value: 'sm' },
            { label: 'Medium', value: 'md' },
            { label: 'Large', value: 'lg' },
          ],
          admin: { condition: shown },
        },
      ],
    },
    {
      type: 'row',
      admin: { condition: shown },
      fields: [
        { name: 'tilt', type: 'number', min: -45, max: 45, defaultValue: -15, admin: { description: 'Degrees' } },
        { name: 'offsetX', label: 'Move right', type: 'number', min: -24, max: 24, defaultValue: 0 },
        { name: 'offsetY', label: 'Move down', type: 'number', min: -24, max: 24, defaultValue: 0 },
      ],
    },
  ],
}
