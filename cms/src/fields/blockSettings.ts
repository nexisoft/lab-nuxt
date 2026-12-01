// cms/src/fields/blockSettings.ts
// Settings every block shares. Matches `BlockSettings` in shared/types.
import type { Field } from 'payload'

export const blockSettings: Field = {
  name: 'settings',
  type: 'group',
  admin: { description: 'Background, spacing and animation for this section.' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'background',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Light surface', value: 'surface' },
            { label: 'Brand colour', value: 'primary' },
          ],
        },
        {
          name: 'spacing',
          type: 'select',
          defaultValue: 'md',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Small', value: 'sm' },
            { label: 'Medium', value: 'md' },
            { label: 'Large', value: 'lg' },
          ],
        },
        {
          name: 'animation',
          type: 'select',
          defaultValue: 'fade-up',
          options: ['none', 'fade-up', 'fade-in', 'slide-left', 'slide-right', 'zoom'].map((v) => ({
            label: v,
            value: v,
          })),
        },
        {
          name: 'anchor',
          type: 'text',
          admin: { description: 'Optional id for links like /about#team (letters, numbers, dashes).' },
          validate: (v: unknown) =>
            !v || /^[a-z0-9-]+$/.test(String(v)) || 'Use lowercase letters, numbers and dashes.',
        },
      ],
    },
  ],
}
