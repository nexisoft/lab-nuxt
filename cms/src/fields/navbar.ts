// cms/src/fields/navbar.ts
// Matches `NavbarOptions` in shared/types. As overrides (Site settings) every option can stay "as preset".
import type { Field } from 'payload'

const toggle = (name: string, label: string, required: boolean, on = false): Field =>
  required
    ? { name, label, type: 'checkbox', defaultValue: on }
    : {
        name,
        label,
        type: 'select',
        defaultValue: 'preset',
        options: [
          { label: 'As preset', value: 'preset' },
          { label: 'On', value: 'on' },
          { label: 'Off', value: 'off' },
        ],
      }

export const navbarFields = (required: boolean): Field[] => [
  {
    type: 'row',
    fields: [
      toggle('transparent', 'Transparent over image heroes', required),
      toggle('sticky', 'Stays at the top when scrolling', required),
      toggle('shrinkOnScroll', 'Shrinks when scrolling', required),
      toggle('topBar', 'Top bar with phone and socials', required),
      toggle('search', 'Search button (Ctrl K)', required, true),
    ],
  },
  {
    name: 'mobileMenu',
    type: 'select',
    required,
    defaultValue: required ? 'dropdown' : undefined,
    options: [
      ...(required ? [] : [{ label: 'As preset', value: 'preset' }]),
      { label: 'Dropdown', value: 'dropdown' },
      { label: 'Side drawer', value: 'drawer' },
      { label: 'Full screen', value: 'fullscreen' },
    ],
  },
]
