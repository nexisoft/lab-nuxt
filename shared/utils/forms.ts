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
    if (f.type === 'step') continue
    const raw = data[f.name]
    if (f.type === 'cards') {
      const picked = (Array.isArray(raw) ? raw : [raw]).filter((v) => typeof v === 'string' && v.trim())
      const known = (v: string) => !f.options?.length || f.options.some((o) => o.value === v)
      if (!picked.length) {
        if (f.required) errors[f.name] = f.multiple ? 'Please choose at least one.' : 'Please choose an option.'
      } else if ((!f.multiple && picked.length > 1) || !picked.every(known)) {
        errors[f.name] = 'Please choose from the options.'
      } else {
        values.push({ field: f.name, value: picked.join(', ') })
      }
      continue
    }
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

export interface FormStep {
  title?: string
  description?: string
  fields: FormField[]
}

/**
 * Splits a form at its Step fields. Fields before the first step form an untitled first step;
 * steps without fields are dropped. A form without steps is one step.
 */
export function formSteps(fields: FormField[]): FormStep[] {
  const steps: FormStep[] = []
  let current: FormStep | undefined
  for (const f of fields) {
    if (f.type === 'step') {
      current = { title: f.label, ...(f.description ? { description: f.description } : {}), fields: [] }
      steps.push(current)
    } else {
      if (!current) steps.push((current = { fields: [] }))
      current.fields.push(f)
    }
  }
  return steps.filter((s) => s.fields.length)
}

/** The first step holding a field with an error, or -1. */
export function firstStepWithError(steps: FormStep[], errors: Record<string, string>): number {
  return steps.findIndex((s) => s.fields.some((f) => errors[f.name]))
}
