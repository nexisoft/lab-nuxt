// shared/utils/date.ts
/** "2026-11-20T08:00:00Z" → "20 Nov 2026" (Nairobi time). Non-ISO text is returned as-is. */
export function formatPostDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  })
}
