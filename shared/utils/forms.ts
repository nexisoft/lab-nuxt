// shared/utils/forms.ts
// Validates a submission against the form the editor built. The browser runs it for instant
// feedback, the server runs it again because the browser can't be trusted. Pure (unit-tested).
import type { FormField } from '../types/site'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_LENGTH: Partial<Record<FormField['type'], number>> = { text: 200, email: 254, textarea: 5000 }

export type FormValue = string | number | boolean
export interface ValidatedSubmission {
  /** Only the form's own fields, cleaned, in form order. */
  values: { field: string; value: FormValue }[]
  /** Field name → message for the visitor. Empty when valid. */
  errors: Record<string, string>
}

export function validateSubmission(fields: FormField[], data: Record<string, unknown>): ValidatedSubmission {
  const values: ValidatedSubmission['values'] = []
  const errors: Record<string, string> = {}
  const label = (f: FormField) => f.label || f.name

  for (const f of fields) {
    const raw = data[f.name]
    if (f.type === 'checkbox') {
      const checked = raw === true || raw === 'true' || raw === 'on'
      if (f.required && !checked) errors[f.name] = 'Please tick this box to continue.'
      values.push({ field: f.name, value: checked })
      continue
    }

    const text = typeof raw === 'string' ? raw.trim() : typeof raw === 'number' ? String(raw) : ''
    if (!text) {
      if (f.required) errors[f.name] = `Please fill in “${label(f)}”.`
      continue
    }
    const max = MAX_LENGTH[f.type]
    if (max && text.length > max) {
      errors[f.name] = `Please keep this under ${max} characters.`
      continue
    }

    switch (f.type) {
      case 'email':
        if (!EMAIL_PATTERN.test(text)) errors[f.name] = 'Please enter a valid email address.'
        else values.push({ field: f.name, value: text.toLowerCase() })
        break
      case 'number': {
        const n = Number(text)
        if (!Number.isFinite(n)) errors[f.name] = 'Please enter a number.'
        else values.push({ field: f.name, value: n })
        break
      }
      case 'select':
      case 'radio':
        if (f.options?.length && !f.options.some((o) => o.value === text)) errors[f.name] = 'Please choose an option.'
        else values.push({ field: f.name, value: text })
        break
      case 'date':
        if (Number.isNaN(Date.parse(text))) errors[f.name] = 'Please enter a valid date.'
        else values.push({ field: f.name, value: text })
        break
      default:
        values.push({ field: f.name, value: text })
    }
  }
  return { values, errors }
}
