import { describe, expect, it } from 'vitest'
import { clientIp, nextWindow } from '../server/utils/rateLimit'
import type { FormField } from '../shared/types/site'
import { firstStepWithError, formSteps, validateSubmission } from '../shared/utils/forms'

// Forms as an editor might build them (inline, so each site's own forms can differ).
const contact: { fields: FormField[] } = {
  fields: [
    { name: 'name', label: 'Your name', type: 'text', required: true, width: 50 },
    { name: 'email', label: 'Email', type: 'email', required: true, width: 50 },
    { name: 'phone', label: 'Phone (optional)', type: 'text', width: 50 },
    {
      name: 'service',
      label: 'What do you need?',
      type: 'select',
      width: 50,
      options: [
        { label: 'Marketing website', value: 'marketing-websites' },
        { label: 'Website audit', value: 'website-audit' },
        { label: 'Something else', value: 'other' },
      ],
    },
    { name: 'message', label: 'Message', type: 'textarea', required: true },
  ],
}
const planner: { fields: FormField[] } = {
  fields: [
    { name: 'step-1', type: 'step', label: 'What you need', description: 'Pick everything that applies.' },
    {
      name: 'needs',
      label: 'What do you need?',
      type: 'cards',
      multiple: true,
      required: true,
      options: [
        { label: 'Web application', value: 'web-applications' },
        { label: 'Not sure yet', value: 'not-sure' },
      ],
    },
    { name: 'step-2', type: 'step', label: 'About the project' },
    { name: 'goal', label: 'What should it do?', type: 'textarea', required: true },
    { name: 'timeline', label: 'When?', type: 'select', width: 50 },
    { name: 'budget', label: 'Budget', type: 'select', width: 50 },
    { name: 'step-3', type: 'step', label: 'Your details' },
    { name: 'name', label: 'Your name', type: 'text', required: true, width: 50 },
    { name: 'email', label: 'Email', type: 'email', required: true, width: 50 },
    { name: 'phone', label: 'Phone', type: 'text', width: 50 },
    { name: 'company', label: 'Company', type: 'text', width: 50 },
  ],
}
const ok = { name: ' Wanjiku ', email: 'Wanjiku@Example.co.ke', message: 'Hello', service: 'website-audit' }

describe('validateSubmission', () => {
  it('accepts a valid submission, trims and lower-cases email, keeps form order', () => {
    const { values, errors } = validateSubmission(contact.fields, ok)
    expect(errors).toEqual({})
    expect(values).toEqual([
      { field: 'name', value: 'Wanjiku' },
      { field: 'email', value: 'wanjiku@example.co.ke' },
      { field: 'service', value: 'website-audit' },
      { field: 'message', value: 'Hello' },
    ])
  })

  it('reports missing required fields with the field label', () => {
    const { errors } = validateSubmission(contact.fields, {})
    expect(Object.keys(errors).sort()).toEqual(['email', 'message', 'name'])
    expect(errors.name).toContain('Your name')
  })

  it('rejects a bad email, an unknown choice and over-long text', () => {
    const { errors } = validateSubmission(contact.fields, {
      ...ok,
      email: 'not-an-email',
      service: 'hacked',
      message: 'x'.repeat(5001),
    })
    expect(Object.keys(errors).sort()).toEqual(['email', 'message', 'service'])
  })

  it('ignores fields the form does not have (no extra data stored)', () => {
    const { values } = validateSubmission(contact.fields, { ...ok, isAdmin: true })
    expect(values.map((v) => v.field)).not.toContain('isAdmin')
  })

  it('handles checkboxes, numbers and dates', () => {
    const fields: FormField[] = [
      { name: 'consent', type: 'checkbox', required: true, label: 'I agree' },
      { name: 'guests', type: 'number' },
      { name: 'day', type: 'date' },
    ]
    expect(validateSubmission(fields, { consent: false }).errors.consent).toBeDefined()
    const { values, errors } = validateSubmission(fields, { consent: true, guests: '4', day: '2026-12-24' })
    expect(errors).toEqual({})
    expect(values).toEqual([
      { field: 'consent', value: true },
      { field: 'guests', value: 4 },
      { field: 'day', value: '2026-12-24' },
    ])
    expect(validateSubmission(fields, { consent: true, guests: 'many' }).errors.guests).toBeDefined()
  })
})

describe('rate limit window', () => {
  const t0 = 1_000_000
  it('allows up to the limit, then blocks until the window resets', () => {
    let entry = null
    for (let i = 1; i <= 3; i++) {
      const r = nextWindow(entry, t0 + i, 3, 60_000)
      expect(r.allowed).toBe(true)
      entry = r.entry
    }
    const blocked = nextWindow(entry, t0 + 10, 3, 60_000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfter).toBe(60)
    expect(nextWindow(blocked.entry, t0 + 60_001, 3, 60_000).allowed).toBe(true)
  })
})

describe('client IP behind the proxy', () => {
  it('uses the address the proxy added (last), not ones the visitor sent', () => {
    expect(clientIp('6.6.6.6, 41.90.1.2', '172.18.0.5')).toBe('41.90.1.2')
    expect(clientIp(undefined, '41.90.1.2')).toBe('41.90.1.2')
    expect(clientIp('', undefined)).toBe('unknown')
  })
})

describe('multi-step forms', () => {
  const field = (name: string, type: FormField['type'] = 'text', extra: Partial<FormField> = {}): FormField => ({
    name,
    type,
    ...extra,
  })

  it('splits a form at its steps, with titles and lines', () => {
    const steps = formSteps(planner.fields)
    expect(steps.map((s) => [s.title, s.fields.map((f) => f.name)])).toEqual([
      ['What you need', ['needs']],
      ['About the project', ['goal', 'timeline', 'budget']],
      ['Your details', ['name', 'email', 'phone', 'company']],
    ])
    expect(steps[0]!.description).toBe('Pick everything that applies.')
  })

  it('puts fields before the first step in an untitled step and drops empty steps', () => {
    const steps = formSteps([
      field('a'),
      field('s1', 'step', { label: 'One' }),
      field('s2', 'step', { label: 'Empty' }),
      field('b'),
    ])
    expect(steps).toEqual([{ fields: [field('a')] }, { title: 'Empty', fields: [field('b')] }])
    expect(formSteps(contact.fields)).toHaveLength(1)
  })

  it('finds the first step with an error', () => {
    const steps = formSteps(planner.fields)
    expect(firstStepWithError(steps, { email: 'x', goal: 'y' })).toBe(1)
    expect(firstStepWithError(steps, {})).toBe(-1)
  })

  it('never stores or requires anything for a step', () => {
    const { values, errors } = validateSubmission(planner.fields, {
      needs: ['web-applications'],
      goal: 'A fees portal',
      name: 'Amina',
      email: 'amina@example.co.ke',
    })
    expect(errors).toEqual({})
    expect(values.map((v) => v.field)).toEqual(['needs', 'goal', 'name', 'email'])
  })
})

describe('choice cards', () => {
  const cards = (multiple: boolean, required = true): FormField => ({
    name: 'needs',
    label: 'What do you need?',
    type: 'cards',
    multiple,
    required,
    options: [
      { label: 'Website', value: 'website' },
      { label: 'App', value: 'app' },
    ],
  })

  it('keeps several picks, in the order picked, as one line', () => {
    expect(validateSubmission([cards(true)], { needs: ['app', 'website'] }).values).toEqual([
      { field: 'needs', value: 'app, website' },
    ])
  })

  it('takes one pick when only one is allowed', () => {
    expect(validateSubmission([cards(false)], { needs: 'app' }).values).toEqual([{ field: 'needs', value: 'app' }])
    expect(validateSubmission([cards(false)], { needs: ['app', 'website'] }).errors.needs).toBe(
      'Please choose from the options.',
    )
  })

  it('asks for a pick when required, and refuses unknown values', () => {
    expect(validateSubmission([cards(true)], { needs: [] }).errors.needs).toBe('Please choose at least one.')
    expect(validateSubmission([cards(false)], {}).errors.needs).toBe('Please choose an option.')
    expect(validateSubmission([cards(true)], { needs: ['app', 'hack'] }).errors.needs).toBe(
      'Please choose from the options.',
    )
    expect(validateSubmission([cards(true, false)], { needs: [] })).toEqual({ values: [], errors: {} })
  })
})
