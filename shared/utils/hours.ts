// shared/utils/hours.ts
// Opening hours from Site settings → Contact: one row per set of days with the same times.
// Turned into a sentence for people ("Monday to Friday, 9 am to 5 pm") and schema.org data for Google.
// Pure (unit-tested).
import type { OpeningHours, SiteSettings, Weekday } from '../types/site'

export const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: 'Monday' },
  { value: 'tue', label: 'Tuesday' },
  { value: 'wed', label: 'Wednesday' },
  { value: 'thu', label: 'Thursday' },
  { value: 'fri', label: 'Friday' },
  { value: 'sat', label: 'Saturday' },
  { value: 'sun', label: 'Sunday' },
]

const ORDER = WEEKDAYS.map((d) => d.value)
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

const isValid = (row: OpeningHours) => row.days?.length > 0 && TIME.test(row.opens) && TIME.test(row.closes)

/** "a", "a and b", "a, b and c" */
function joinList(parts: string[]): string {
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : (parts[0] ?? '')
}

/** "09:00" → "9 am", "17:30" → "5:30 pm", "12:00" → "12 pm", "00:00" → "12 am". */
export function formatTime(time: string): string {
  if (!TIME.test(time)) return time
  const [h, m] = time.split(':').map(Number) as [number, number]
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`
}

/** Days in week order. Three or more days in a row become "Monday to Friday". */
export function formatDays(days: Weekday[]): string {
  const sorted = [...new Set(days)].map((d) => ORDER.indexOf(d)).filter((i) => i >= 0)
  sorted.sort((a, b) => a - b)
  const runs: number[][] = []
  for (const i of sorted) {
    const run = runs.at(-1)
    if (run && i === run.at(-1)! + 1) run.push(i)
    else runs.push([i])
  }
  const name = (i: number) => WEEKDAYS[i]!.label
  return joinList(runs.flatMap((r) => (r.length >= 3 ? [`${name(r[0]!)} to ${name(r.at(-1)!)}`] : r.map(name))))
}

/** "Monday to Friday, 9 am to 5 pm; Saturday, 9 am to 1 pm". Empty when there are no valid rows. */
export function formatOpeningHours(rows: OpeningHours[] = []): string {
  return rows
    .filter(isValid)
    .map((r) => `${formatDays(r.days)}, ${formatTime(r.opens)} to ${formatTime(r.closes)}`)
    .join('; ')
}

/** What the site shows: the editor's own text if set, otherwise the sentence built from the rows. */
export function contactHours(contact: SiteSettings['contact']): string {
  return contact.hours?.trim() || formatOpeningHours(contact.openingHours)
}

/** schema.org OpeningHoursSpecification, one per row. */
export function openingHoursLd(rows: OpeningHours[] = []): Record<string, unknown>[] {
  return rows.filter(isValid).map((r) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: r.days.map((d) => WEEKDAYS[ORDER.indexOf(d)]?.label).filter(Boolean),
    opens: r.opens,
    closes: r.closes,
  }))
}
