import { describe, expect, it } from 'vitest'
import forms from '../server/data/forms.json'
import { clientIp, nextWindow } from '../server/utils/rateLimit'
import type { FormField, SiteForm } from '../shared/types/site'
import { validateSubmission } from '../shared/utils/forms'

const contact = (forms as SiteForm[])[0]!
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
