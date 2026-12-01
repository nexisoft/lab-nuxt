// shared/utils/lead.ts
// Contact/lead validation shared by the browser form and POST /api/contact.

export interface LeadInput {
  name: string
  email: string
  message?: string | null
}

export type LeadErrors = Partial<Record<keyof LeadInput, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX = { name: 120, email: 254, message: 5000 }

export function validateLead(input: Partial<LeadInput> | null | undefined): LeadErrors {
  const errors: LeadErrors = {}
  const name = typeof input?.name === 'string' ? input.name.trim() : ''
  const email = typeof input?.email === 'string' ? input.email.trim() : ''
  const message = input?.message

  if (!name) errors.name = 'Please enter your name.'
  else if (name.length > MAX.name) errors.name = `Name must be at most ${MAX.name} characters.`

  if (!email) errors.email = 'Please enter your email address.'
  else if (email.length > MAX.email || !EMAIL.test(email)) errors.email = 'Please enter a valid email address.'

  if (message != null && typeof message !== 'string') errors.message = 'Message must be text.'
  else if (typeof message === 'string' && message.length > MAX.message) {
    errors.message = `Message must be at most ${MAX.message} characters.`
  }

  return errors
}
