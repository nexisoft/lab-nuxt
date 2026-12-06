// cms/src/fields/formFields.ts
// Extra field types for the form builder (fields/forms.ts), read by the site's FormRenderer:
//   Step:          not a field; starts a new step. A form with steps is shown one step at a time.
//   Choice cards:  options as large cards with a line each; one or several may be picked.
import type { Block } from 'payload'

export const StepField: Block = {
  slug: 'step',
  labels: { singular: 'Step', plural: 'Steps' },
  fields: [
    {
      name: 'label',
      label: 'Step title',
      type: 'text',
      required: true,
      admin: {
        description:
          'Starts a new step: the fields below it, up to the next step, are shown together with Back and Next buttons. Example: "About your project".',
      },
    },
    { name: 'description', label: 'Line under the title (optional)', type: 'text' },
  ],
}

export const CardsField: Block = {
  slug: 'cards',
  labels: { singular: 'Choice cards', plural: 'Choice cards' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: { width: '50%', description: 'Short, no spaces, e.g. "needs". Used in emails and links.' },
        },
        { name: 'label', type: 'text', admin: { width: '50%', description: 'The question, e.g. "What do you need?"' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'required', type: 'checkbox' },
        { name: 'multiple', label: 'Several can be picked', type: 'checkbox' },
      ],
    },
    {
      name: 'options',
      type: 'array',
      minRows: 2,
      labels: { singular: 'Option', plural: 'Options' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'value', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
        { name: 'description', label: 'One line under the label (optional)', type: 'text' },
      ],
    },
  ],
}
