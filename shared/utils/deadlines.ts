// shared/utils/deadlines.ts
// Upcoming tax and payroll due dates from the rules kept in the CMS. A date on a weekend or public
// holiday moves to the working day before (the usual guidance; KRA's rules give only the date).
// Kenyan public holidays: the fixed ones in the Public Holidays Act, Good Friday and Easter Monday,
// a holiday on a Sunday observed on the Monday, plus gazetted dates added in the CMS (e.g.
// Idd-ul-Fitr). Dates are plain "YYYY-MM-DD" strings; no time zones involved. Pure (unit-tested).
import type { TaxDeadline } from '../types/site'

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`
const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number]
const utc = (iso: string) => {
  const [y, m, d] = parts(iso)
  return new Date(Date.UTC(y, m - 1, d))
}
const fromUtc = (dt: Date) => isoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
export const addDays = (iso: string, days: number) => {
  const dt = utc(iso)
  dt.setUTCDate(dt.getUTCDate() + days)
  return fromUtc(dt)
}
const weekday = (iso: string) => utc(iso).getUTCDay() // 0 Sunday … 6 Saturday
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()

/** Easter Sunday (Gregorian calendar, anonymous algorithm). */
export function easterSunday(year: number): string {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return isoDate(year, month, day)
}

// New Year, Labour Day, Madaraka, Mazingira, Mashujaa, Jamhuri, Christmas, Boxing Day.
const FIXED: [number, number][] = [
  [1, 1],
  [5, 1],
  [6, 1],
  [10, 10],
  [10, 20],
  [12, 12],
  [12, 25],
  [12, 26],
]

/** Kenyan public holidays in a year, as ISO dates (with the Monday after a Sunday holiday). */
export function kenyaHolidays(year: number, extra: { date: string }[] = []): Set<string> {
  const days = new Set<string>()
  const easter = easterSunday(year)
  const list = [
    ...FIXED.map(([m, d]) => isoDate(year, m, d)),
    addDays(easter, -2),
    addDays(easter, 1),
    ...extra.map((h) => h.date).filter((d) => d.startsWith(`${year}-`)),
  ].sort()
  for (const day of list) days.add(day)
  // A holiday on a Sunday is observed on the next day that is not already a holiday.
  for (const day of list) {
    if (weekday(day) !== 0) continue
    let next = addDays(day, 1)
    while (days.has(next)) next = addDays(next, 1)
    days.add(next)
  }
  return days
}

export const isWorkingDay = (iso: string, holidays: Set<string>) =>
  weekday(iso) !== 0 && weekday(iso) !== 6 && !holidays.has(iso)

/** The date itself if it is a working day, else the working day before it. */
export function workingDayOnOrBefore(iso: string, holidays: Set<string>): string {
  let day = iso
  while (!isWorkingDay(day, holidays)) day = addDays(day, -1)
  return day
}

/** The nth working day of a month. */
export function nthWorkingDay(year: number, month: number, n: number, holidays: Set<string>): string {
  let day = isoDate(year, month, 1)
  let count = isWorkingDay(day, holidays) ? 1 : 0
  while (count < n) {
    day = addDays(day, 1)
    if (isWorkingDay(day, holidays)) count++
  }
  return day
}

export interface DueDate {
  date: string
  title: string
  text?: string
  link?: TaxDeadline['link']
  /** "November 2026" for a monthly return covering the month before. */
  period?: string
  /** The date in the rule, when the due date moved because of a weekend or holiday. */
  movedFrom?: string
}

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
]
export const monthName = (m: number) => MONTHS[m - 1]!

/**
 * Due dates from `from` (inclusive) for the next `months` months, earliest first. Dates that share
 * a day keep the order of the rules in the CMS.
 */
export function dueDates(
  deadlines: TaxDeadline[],
  from: string,
  months: number,
  extraHolidays: { date: string }[] = [],
): DueDate[] {
  const [y0, m0] = parts(from)
  const holidayCache = new Map<number, Set<string>>()
  const holidays = (year: number) => {
    if (!holidayCache.has(year)) holidayCache.set(year, kenyaHolidays(year, extraHolidays))
    return holidayCache.get(year)!
  }
  // Moving back can cross into the previous year (e.g. a deadline on 1 January).
  const allHolidays = (iso: string) => {
    const year = parts(iso)[0]
    return new Set([...holidays(year - 1), ...holidays(year)])
  }
  const out: (DueDate & { order: number })[] = []
  const end = isoDate(y0 + Math.floor((m0 - 1 + months) / 12), ((m0 - 1 + months) % 12) + 1, 1)

  for (let i = 0; i <= months; i++) {
    const year = y0 + Math.floor((m0 - 1 + i) / 12)
    const month = ((m0 - 1 + i) % 12) + 1
    deadlines.forEach((dl, order) => {
      const applies =
        dl.rule === 'monthly' ||
        dl.rule === 'monthlyWorkingDay' ||
        (dl.rule === 'yearly' && dl.month === month) ||
        (dl.rule === 'months' && (dl.months ?? []).includes(month))
      if (!applies || !(dl.day >= 1)) return
      let date: string
      let movedFrom: string | undefined
      if (dl.rule === 'monthlyWorkingDay') {
        date = nthWorkingDay(year, month, Math.min(dl.day, 20), allHolidays(isoDate(year, month, 1)))
      } else {
        const nominal = isoDate(year, month, Math.min(dl.day, daysInMonth(year, month)))
        date = workingDayOnOrBefore(nominal, allHolidays(nominal))
        if (date !== nominal) movedFrom = nominal
      }
      if (date < from || date >= end) return
      const prev = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 }
      const monthly = dl.rule === 'monthly' || dl.rule === 'monthlyWorkingDay'
      out.push({
        date,
        title: dl.title,
        ...(dl.text ? { text: dl.text } : {}),
        ...(dl.link ? { link: dl.link } : {}),
        ...(monthly && dl.forPreviousMonth !== false ? { period: `${monthName(prev.m)} ${prev.y}` } : {}),
        ...(movedFrom ? { movedFrom } : {}),
        order,
      })
    })
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order).map(({ order: _order, ...d }) => d)
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** "Wed 9 Dec 2026" (no commas, the same on server and browser). */
export function formatDay(iso: string, opts: { year?: boolean; weekday?: boolean } = {}): string {
  const [y, m, d] = parts(iso)
  return [opts.weekday !== false ? WEEKDAYS[weekday(iso)] : '', d, monthName(m).slice(0, 3), opts.year ? y : '']
    .filter((x) => x !== '')
    .join(' ')
}

/** Today's date in Nairobi, as "YYYY-MM-DD". */
export const todayInNairobi = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(now)

// ---------- Calendar file (.ics) ----------

const icsText = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1')
const bytes = (s: string) => new TextEncoder().encode(s).length
/** Lines over 75 bytes are folded (RFC 5545). */
function fold(line: string): string {
  const out: string[] = []
  let rest = line
  while (bytes(rest) > 75) {
    let cut = 75
    while (bytes(rest.slice(0, cut)) > 75) cut--
    out.push(rest.slice(0, cut))
    rest = ` ${rest.slice(cut)}`
  }
  out.push(rest)
  return out.join('\r\n')
}

/** All-day events, one per due date. `stamp` is the time the file was made (UTC, "YYYYMMDDTHHMMSSZ"). */
export function toIcs(dates: DueDate[], opts: { name: string; host: string; stamp: string }): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${icsText(opts.name)}//Tax deadlines//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsText(`${opts.name}: tax deadlines`)}`,
  ]
  for (const d of dates) {
    const day = d.date.replace(/-/g, '')
    const summary = d.period ? `${d.title} for ${d.period}` : d.title
    const slug = d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    lines.push(
      'BEGIN:VEVENT',
      `UID:${day}-${slug}@${opts.host}`,
      `DTSTAMP:${opts.stamp}`,
      `DTSTART;VALUE=DATE:${day}`,
      `DTEND;VALUE=DATE:${addDays(d.date, 1).replace(/-/g, '')}`,
      `SUMMARY:${icsText(`${summary} due`)}`,
      ...(d.text ? [`DESCRIPTION:${icsText(d.text)}`] : []),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
