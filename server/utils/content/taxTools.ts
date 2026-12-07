// server/utils/content/taxTools.ts
// Tax tools from the CMS global (or the mock JSON) → TaxTools. Numbers come back as numbers,
// unticked boxes are honoured, broken deadline rows and dates are dropped, and rates that can't be
// calculated with give null (the calculator then stays hidden instead of showing wrong figures).
import type { DeadlineRule, Link, PayrollRates, TaxDeadline, TaxTools } from '#shared/types/site'
import { ratesProblem } from '#shared/utils/paye'

type Doc = Record<string, unknown>
const RULES: DeadlineRule[] = ['monthly', 'monthlyWorkingDay', 'yearly', 'months']
const DATE = /^\d{4}-\d{2}-\d{2}$/

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined
}
const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const doc = (v: unknown) => (v && typeof v === 'object' ? (v as Doc) : {})

export function toTaxTools(raw: unknown): TaxTools | null {
  const d = doc(raw)
  const r = doc(d.rates)
  const nssf = doc(r.nssf)
  const shif = doc(r.shif)
  const off = doc(r.deductBeforePaye)
  const rates: PayrollRates = {
    effectiveFrom: text(r.effectiveFrom) ?? '',
    bands: ((r.bands as Doc[] | undefined) ?? []).flatMap((b) => {
      const rate = num(b.rate)
      const upTo = num(b.upTo)
      return rate === undefined ? [] : [{ ...(upTo !== undefined ? { upTo } : {}), rate }]
    }),
    personalRelief: num(r.personalRelief) ?? Number.NaN,
    nssf: {
      rate: num(nssf.rate) ?? Number.NaN,
      lowerLimit: num(nssf.lowerLimit) ?? 0,
      upperLimit: num(nssf.upperLimit) ?? 0,
    },
    shif: { rate: num(shif.rate) ?? Number.NaN, minimum: num(shif.minimum) ?? 0 },
    housingLevy: { rate: num(doc(r.housingLevy).rate) ?? Number.NaN },
    deductBeforePaye: { nssf: off.nssf !== false, shif: off.shif !== false, housingLevy: off.housingLevy !== false },
    ...(text(r.note) ? { note: text(r.note) } : {}),
  }
  if (ratesProblem(rates)) return null

  const deadlines: TaxDeadline[] = ((d.deadlines as Doc[] | undefined) ?? []).flatMap((row) => {
    const title = text(row.title)
    const rule = row.rule as DeadlineRule
    const day = num(row.day)
    if (!title || !RULES.includes(rule) || !day || day < 1 || day > 31) return []
    const month = num(row.month)
    const months = ((row.months as unknown[] | undefined) ?? []).map(num).filter((m): m is number => !!m)
    const link = doc(row.link)
    if (rule === 'yearly' && !month) return []
    if (rule === 'months' && !months.length) return []
    return [
      {
        title,
        rule,
        day,
        ...(text(row.text) ? { text: text(row.text) } : {}),
        ...(rule === 'yearly' ? { month } : {}),
        ...(rule === 'months' ? { months } : {}),
        ...(row.forPreviousMonth === false ? { forPreviousMonth: false } : {}),
        ...(text(link.label) && text(link.to) ? { link: { label: text(link.label), to: text(link.to) } as Link } : {}),
      },
    ]
  })

  const holidays = ((d.holidays as Doc[] | undefined) ?? []).flatMap((h) => {
    const date = text(h.date)
    return date && DATE.test(date) ? [{ date, name: text(h.name) ?? 'Public holiday' }] : []
  })

  return { rates, deadlines, holidays }
}
