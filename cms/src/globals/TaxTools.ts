// cms/src/globals/TaxTools.ts
// Kenyan payroll rates and tax deadlines, used by the PAYE calculator and the deadlines calendar
// (blocks "PAYE calculator" and "Tax deadlines"). Matches `TaxTools` in shared/types/site.ts.
// When KRA, NSSF or SHA change a rate, update it here: every calculator on the site follows.
import type { Field, GlobalConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { link } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const dateText = (name: string, label: string, description: string, required = false): Field => ({
  name,
  label,
  type: 'text',
  required,
  admin: { description },
  validate: (v: string | null | undefined) =>
    (!v && !required) || (v && DATE.test(v.trim())) ? true : 'A date as YYYY-MM-DD, e.g. 2026-02-01.',
})
const percent = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'number',
  required: true,
  min: 0,
  max: 100,
  admin: { step: 0.01, ...(description ? { description } : {}) },
})
const shillings = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'number',
  required: true,
  min: 0,
  admin: description ? { description } : undefined,
})
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
].map((label, i) => ({ label, value: String(i + 1) }))

export const TaxTools: GlobalConfig = {
  slug: 'tax-tools',
  label: 'Tax tools',
  admin: {
    group: 'Settings',
    description: 'Rates for the PAYE calculator and the rules for the tax deadlines calendar (Kenya).',
  },
  access: { read: anyone, update: isEditor },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Payroll rates',
          fields: [
            {
              name: 'rates',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    dateText('effectiveFrom', 'Rates apply from', 'Shown under the calculator.', true),
                    shillings('personalRelief', 'Personal relief (KES a month)', 'Taken off the tax.'),
                  ],
                },
                {
                  name: 'bands',
                  label: 'PAYE bands (monthly taxable pay)',
                  type: 'array',
                  minRows: 1,
                  admin: {
                    description: 'In order. Leave "Up to" empty on the last band only (everything above).',
                    initCollapsed: false,
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'upTo', label: 'Up to (KES)', type: 'number', min: 0 },
                        percent('rate', 'Rate (%)'),
                      ],
                    },
                  ],
                },
                {
                  name: 'nssf',
                  label: 'NSSF (employee share; the employer pays the same)',
                  type: 'group',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        percent('rate', 'Rate (%)'),
                        shillings('lowerLimit', 'Lower earnings limit (KES)', 'Tier I is on pay up to this.'),
                        shillings('upperLimit', 'Upper earnings limit (KES)', 'Tier II is on pay between the two.'),
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'shif',
                      label: 'SHIF',
                      type: 'group',
                      fields: [percent('rate', 'Rate (%)'), shillings('minimum', 'Minimum (KES)')],
                    },
                    {
                      name: 'housingLevy',
                      label: 'Housing Levy (employee share)',
                      type: 'group',
                      fields: [percent('rate', 'Rate (%)')],
                    },
                  ],
                },
                {
                  name: 'deductBeforePaye',
                  label: 'Taken off pay before PAYE is worked out',
                  type: 'group',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'nssf', label: 'NSSF', type: 'checkbox', defaultValue: true },
                        { name: 'shif', label: 'SHIF', type: 'checkbox', defaultValue: true },
                        { name: 'housingLevy', label: 'Housing Levy', type: 'checkbox', defaultValue: true },
                      ],
                    },
                  ],
                },
                {
                  name: 'note',
                  label: 'Where the rates come from',
                  type: 'textarea',
                  admin: { description: 'Shown under the calculator, e.g. "Finance Act 2026; NSSF Year 4".' },
                },
              ],
            },
          ],
        },
        {
          label: 'Deadlines',
          fields: [
            {
              name: 'deadlines',
              type: 'array',
              labels: { singular: 'Deadline', plural: 'Deadlines' },
              admin: {
                description:
                  'Dates on a weekend or public holiday move to the working day before. Same-day deadlines show in this order.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', type: 'text', required: true, admin: { description: 'e.g. "PAYE".' } },
                    {
                      name: 'rule',
                      type: 'select',
                      required: true,
                      defaultValue: 'monthly',
                      options: [
                        { value: 'monthly', label: 'Every month, on a day' },
                        { value: 'monthlyWorkingDay', label: 'Every month, on the nth working day' },
                        { value: 'yearly', label: 'Once a year' },
                        { value: 'months', label: 'In some months' },
                      ],
                    },
                    {
                      name: 'day',
                      type: 'number',
                      required: true,
                      min: 1,
                      max: 31,
                      admin: { description: 'Day of the month, or the working day number.' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'month',
                      type: 'select',
                      options: MONTHS,
                      admin: { condition: (_, s) => s?.rule === 'yearly' },
                    },
                    {
                      name: 'months',
                      type: 'select',
                      hasMany: true,
                      options: MONTHS,
                      admin: { condition: (_, s) => s?.rule === 'months' },
                    },
                    {
                      name: 'forPreviousMonth',
                      label: 'For the month before',
                      type: 'checkbox',
                      defaultValue: true,
                      admin: {
                        condition: (_, s) => s?.rule === 'monthly' || s?.rule === 'monthlyWorkingDay',
                        description: 'Shows "for November" on the December date.',
                      },
                    },
                  ],
                },
                { name: 'text', type: 'textarea', admin: { description: 'One line about who it applies to.' } },
                link('link', 'Link (optional)'),
              ],
            },
            {
              name: 'holidays',
              label: 'Extra public holidays',
              type: 'array',
              admin: {
                description:
                  'Fixed holidays, Good Friday and Easter Monday are built in. Add holidays that move each year once they are gazetted, e.g. Idd-ul-Fitr.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    dateText('date', 'Date', 'YYYY-MM-DD', true),
                    { name: 'name', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
