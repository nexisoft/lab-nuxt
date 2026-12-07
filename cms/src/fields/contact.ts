// cms/src/fields/contact.ts
// Site settings → Contact. Matches `SiteSettings['contact']` in shared/types/site.ts.
import type { Field } from 'payload'

const DAYS = [
  { label: 'Monday', value: 'mon' },
  { label: 'Tuesday', value: 'tue' },
  { label: 'Wednesday', value: 'wed' },
  { label: 'Thursday', value: 'thu' },
  { label: 'Friday', value: 'fri' },
  { label: 'Saturday', value: 'sat' },
  { label: 'Sunday', value: 'sun' },
]

// Every half hour, stored as 24-hour "HH:MM" and shown as "9:00 am".
const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2)
  const m = i % 2 ? '30' : '00'
  return { value: `${String(h).padStart(2, '0')}:${m}`, label: `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}` }
})

const internationalNumber = (value: unknown) => {
  const v = String(value ?? '').trim()
  if (!v) return true
  const digits = v.replace(/\D/g, '')
  return /^\+?[\d\s().-]+$/.test(v) && digits.length >= 8 && digits.length <= 15 && !digits.startsWith('0')
    ? true
    : 'Use the international format with the country code, e.g. +254 723 602 705.'
}

export const contactField: Field = {
  name: 'contact',
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text', required: true },
        {
          name: 'phone2',
          label: 'Second phone',
          type: 'text',
          admin: { description: 'Optional. Shown next to the first number.' },
        },
      ],
    },
    { name: 'address', type: 'text', required: true },
    {
      name: 'openingHours',
      label: 'Opening hours',
      type: 'array',
      labels: { singular: 'Opening times', plural: 'Opening times' },
      admin: {
        description:
          'One row for each set of days with the same times, e.g. Monday to Friday, 9:00 am to 5:00 pm. Days in no row show as closed. Add a row to open on Saturdays.',
        initCollapsed: false,
      },
      fields: [
        { name: 'days', type: 'select', hasMany: true, required: true, options: DAYS },
        {
          type: 'row',
          fields: [
            { name: 'opens', type: 'select', required: true, defaultValue: '09:00', options: TIMES },
            { name: 'closes', type: 'select', required: true, defaultValue: '17:00', options: TIMES },
          ],
        },
      ],
    },
    {
      name: 'hours',
      label: 'Hours text (optional)',
      type: 'text',
      admin: {
        description:
          'Replaces the sentence worked out from the opening times, e.g. "By appointment". Leave empty to use the rows above.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'whatsapp',
          label: 'WhatsApp number',
          type: 'text',
          validate: internationalNumber,
          admin: { description: 'With the country code, e.g. +254 723 602 705. Leave empty for no WhatsApp links.' },
        },
        {
          name: 'whatsappButton',
          label: 'WhatsApp button',
          type: 'select',
          defaultValue: 'phones',
          options: [
            { label: 'On phones', value: 'phones' },
            { label: 'On all screens', value: 'all' },
            { label: 'Hidden', value: 'hidden' },
          ],
        },
      ],
    },
    {
      name: 'whatsappMessage',
      label: 'WhatsApp opening message',
      type: 'text',
      admin: { description: 'Optional. The chat starts with this text, e.g. "Hello, I have a question about…".' },
    },
  ],
}
