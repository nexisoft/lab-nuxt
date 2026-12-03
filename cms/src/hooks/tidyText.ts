// cms/src/hooks/tidyText.ts
// Field hook: trims text and turns runs of spaces into one ("Nexify  Solutions " → "Nexify Solutions").
// For names and one-line text that end up in titles, menus and search results.
import type { FieldHook } from 'payload'

export const tidy = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : value)

export const tidyText: FieldHook = ({ value }) => tidy(value)
