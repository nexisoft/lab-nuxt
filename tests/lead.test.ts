import { describe, expect, it } from 'vitest'
import { validateLead } from '../shared/utils/lead'

describe('validateLead', () => {
  it('accepts a valid lead', () => {
    expect(validateLead({ name: 'Amina', email: 'amina@example.com', message: 'Hello' })).toEqual({})
  })

  it('requires name and email', () => {
    expect(validateLead({})).toEqual({
      name: 'Please enter your name.',
      email: 'Please enter your email address.',
    })
  })

  it('treats whitespace-only values as missing', () => {
    expect(validateLead({ name: '   ', email: '  ' })).toHaveProperty('name')
  })

  it('rejects an invalid email', () => {
    expect(validateLead({ name: 'A', email: 'not-an-email' }).email).toBe('Please enter a valid email address.')
  })

  it('rejects non-string and oversized messages', () => {
    expect(validateLead({ name: 'A', email: 'a@b.co', message: 42 as unknown as string })).toHaveProperty('message')
    expect(validateLead({ name: 'A', email: 'a@b.co', message: 'x'.repeat(5001) })).toHaveProperty('message')
  })

  it('handles a missing body', () => {
    expect(Object.keys(validateLead(null))).toEqual(['name', 'email'])
  })
})
