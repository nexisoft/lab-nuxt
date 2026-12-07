// PAYE and take-home pay, and tax deadlines. The expected figures are worked out by hand, step by
// step, from the published rules: PAYE bands 10 / 25 / 30 / 32.5 / 35 % (Finance Act 2023, unchanged
// in 2026), personal relief KES 2,400, NSSF Year 4 (6 % on KES 9,000 / 108,000, February 2026), SHIF
// 2.75 % (minimum KES 300) and the Housing Levy 1.5 %, both taken off pay before PAYE.
import { describe, expect, it } from 'vitest'
import data from '../server/data/tax-tools.json'
import { createPayloadMapper } from '../server/utils/content/payload'
import { toTaxTools } from '../server/utils/content/taxTools'
import type { PayeCalculatorBlock, PayrollRates, TaxDeadline, TaxDeadlinesBlock } from '../shared/types/site'
import pagesRes from './fixtures/payload-pages-tax-tools.json'
import toolsRes from './fixtures/payload-tax-tools.json'
import {
  dueDates,
  easterSunday,
  formatDay,
  kenyaHolidays,
  nthWorkingDay,
  todayInNairobi,
  toIcs,
} from '../shared/utils/deadlines'
import { calculatePaye, kes, ratesProblem } from '../shared/utils/paye'

const rates = data.rates as PayrollRates
const deadlines = data.deadlines as TaxDeadline[]

describe('PAYE and take-home pay', () => {
  it('KES 120,000: every deduction, matching the NexiHR preview payslip', () => {
    const r = calculatePaye(120_000, rates)
    expect(r.nssfTier1).toBe(540) // 6 % of 9,000
    expect(r.nssfTier2).toBe(5940) // 6 % of (108,000 − 9,000)
    expect(r.nssf).toBe(6480)
    expect(r.shif).toBe(3300) // 2.75 % of 120,000
    expect(r.housingLevy).toBe(1800) // 1.5 % of 120,000
    expect(r.taxable).toBe(108_420) // 120,000 − 6,480 − 3,300 − 1,800
    // 24,000 × 10 % + 8,333 × 25 % + (108,420 − 32,333) × 30 %
    expect(r.taxBeforeRelief).toBe(2400 + 2083.25 + 22_826.1)
    expect(r.paye).toBe(24_909.35) // less 2,400 relief
    expect(r.net).toBe(83_510.65)
    expect(kes(r.net)).toBe('KES 83,511')
    expect(r.employer).toEqual({ nssf: 6480, housingLevy: 1800, total: 8280 })
    expect(r.bands.map((b) => b.rate)).toEqual([10, 25, 30])
  })

  it('KES 50,000', () => {
    const r = calculatePaye(50_000, rates)
    expect(r.nssf).toBe(540 + 2460) // Tier II: 6 % of 41,000
    expect(r.shif).toBe(1375)
    expect(r.housingLevy).toBe(750)
    expect(r.taxable).toBe(44_875)
    expect(r.paye).toBe(5845.85) // 2,400 + 2,083.25 + 12,542 × 30 % − 2,400
    expect(r.net).toBe(39_029.15)
  })

  it('KES 20,000: tax is below the relief, so no PAYE', () => {
    const r = calculatePaye(20_000, rates)
    expect(r.nssf).toBe(1200)
    expect(r.taxable).toBe(17_950)
    expect(r.taxBeforeRelief).toBe(1795)
    expect(r.relief).toBe(1795) // relief never makes tax negative
    expect(r.paye).toBe(0)
    expect(r.net).toBe(17_950)
  })

  it('KES 10,000: SHIF is at least KES 300', () => {
    expect(calculatePaye(10_000, rates).shif).toBe(300) // 2.75 % would be 275
  })

  it('KES 1,000,000: all five bands, NSSF capped', () => {
    const r = calculatePaye(1_000_000, rates)
    expect(r.nssf).toBe(6480)
    expect(r.taxable).toBe(951_020) // − 6,480 − 27,500 − 15,000
    expect(r.bands.map((b) => [b.rate, b.taxed])).toEqual([
      [10, 24_000],
      [25, 8333],
      [30, 467_667],
      [32.5, 300_000],
      [35, 151_020],
    ])
    expect(r.paye).toBe(292_740.35) // 295,140.35 − 2,400
    expect(r.net).toBe(658_279.65)
  })

  it('treats nothing, a negative or a non-number as zero pay', () => {
    for (const pay of [0, -5, Number.NaN]) {
      const r = calculatePaye(pay, rates)
      expect([r.gross, r.shif, r.paye, r.net]).toEqual([0, 0, 0, 0])
    }
  })

  it('follows the settings: contributions not taken off before PAYE raise the tax', () => {
    const r = calculatePaye(120_000, { ...rates, deductBeforePaye: { nssf: true, shif: false, housingLevy: false } })
    expect(r.taxable).toBe(113_520)
    expect(r.paye).toBe(26_439.35)
  })

  it('accepts the default rates and rejects broken ones', () => {
    expect(ratesProblem(rates)).toBeNull()
    expect(ratesProblem({ ...rates, bands: [] })).toMatch(/No PAYE bands/)
    expect(ratesProblem({ ...rates, bands: [{ upTo: 24_000, rate: 10 }] })).toMatch(/no upper limit/)
    expect(ratesProblem({ ...rates, bands: [{ rate: 10 }, { rate: 30 }] })).toMatch(/Only one/)
  })
})

describe('Kenyan public holidays', () => {
  it('knows Easter', () => {
    expect(easterSunday(2026)).toBe('2026-04-05')
    expect(easterSunday(2027)).toBe('2027-03-28')
  })

  it('has the fixed holidays, Good Friday and Easter Monday, and moves Sunday holidays to Monday', () => {
    const h = kenyaHolidays(2027)
    for (const day of [
      '2027-01-01',
      '2027-03-26',
      '2027-03-29',
      '2027-05-01',
      '2027-06-01',
      '2027-10-20',
      '2027-12-12',
    ])
      expect(h.has(day), day).toBe(true)
    expect(h.has('2027-10-11')).toBe(true) // Mazingira Day, Sunday 10 October
    expect(h.has('2027-12-27')).toBe(true) // Boxing Day, Sunday 26 December
    expect(h.has('2027-12-13')).toBe(true) // Jamhuri Day, Sunday 12 December
  })

  it('adds gazetted holidays from the CMS', () => {
    expect(kenyaHolidays(2027, [{ date: '2027-03-10' }]).has('2027-03-10')).toBe(true)
  })

  it('counts working days past weekends and holidays', () => {
    expect(nthWorkingDay(2027, 1, 9, kenyaHolidays(2027))).toBe('2027-01-14') // 1 January is a holiday
    expect(nthWorkingDay(2026, 12, 9, kenyaHolidays(2026))).toBe('2026-12-11')
  })
})

describe('tax deadlines', () => {
  const december = dueDates(deadlines, '2026-12-01', 1)

  it('lists December 2026 in date order, for November', () => {
    expect(december.map((d) => `${d.date} ${d.title}`)).toEqual([
      '2026-12-09 PAYE',
      '2026-12-09 NSSF',
      '2026-12-09 SHIF',
      '2026-12-11 Housing Levy',
      '2026-12-18 VAT',
      '2026-12-18 Turnover tax',
      '2026-12-18 Monthly rental income tax',
      '2026-12-18 Instalment tax',
    ])
    expect(december[0]!.period).toBe('November 2026')
    expect(december.find((d) => d.title === 'Instalment tax')!.period).toBeUndefined()
  })

  it('moves a date on a weekend to the working day before, and says so', () => {
    const vat = december.find((d) => d.title === 'VAT')!
    expect(vat.movedFrom).toBe('2026-12-20') // a Sunday
    expect(dueDates(deadlines, '2027-01-01', 1)[0]).toMatchObject({ date: '2027-01-08', movedFrom: '2027-01-09' })
  })

  it('puts January returns in the year before', () => {
    expect(dueDates(deadlines, '2027-01-01', 1)[0]!.period).toBe('December 2026')
  })

  it('includes the yearly returns: individual returns by 30 April from 2027', () => {
    const april = dueDates(deadlines, '2027-04-01', 1).map((d) => `${d.date} ${d.title}`)
    expect(april).toContain('2027-04-30 Individual income tax return')
    expect(april).toContain('2027-04-30 Company tax balance')
    expect(april).toContain('2027-04-20 Instalment tax')
  })

  it('starts from the given day and stops after the given months', () => {
    const list = dueDates(deadlines, '2026-12-10', 12)
    expect(list[0]!.date).toBe('2026-12-11')
    expect(list.at(-1)!.date < '2027-12-01').toBe(true)
    expect(list.filter((d) => d.title === 'PAYE')).toHaveLength(11) // January to November 2027
  })

  it('formats days and finds today in Nairobi', () => {
    expect(formatDay('2026-12-09')).toBe('Wed 9 Dec')
    expect(formatDay('2026-12-09', { year: true })).toBe('Wed 9 Dec 2026')
    expect(todayInNairobi(new Date('2026-12-06T21:30:00Z'))).toBe('2026-12-07') // 00:30 in Nairobi
  })

  it('writes a calendar file with one all-day event per date', () => {
    const ics = toIcs(december.slice(0, 2), { name: 'Acme', host: 'example.co.ke', stamp: '20261207T000000Z' })
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics).toContain('DTSTART;VALUE=DATE:20261209\r\nDTEND;VALUE=DATE:20261210')
    expect(ics).toContain('SUMMARY:PAYE for November 2026 due')
    expect(ics).toContain('UID:20261209-paye@example.co.ke')
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true)
    // Long lines are folded with a CRLF and a space; unfolded, the text is whole.
    expect(ics).toMatch(/\r\n /)
    expect(ics.replace(/\r\n /g, '')).toContain(
      'DESCRIPTION:Tax deducted from salaries in the month before. File and pay on iTax.',
    )
  })
})

// The fixtures were captured from a CMS seeded with server/data (Settings → Tax tools, and the two
// tool pages), so the CMS and the mock source must give the same result.
describe('tax tools from the CMS', () => {
  const map = createPayloadMapper('https://cms.example.co.ke/')

  it('reads the CMS global exactly like the mock JSON', () => {
    const fromCms = toTaxTools(map.normalize(toolsRes))
    expect(fromCms).not.toBeNull()
    expect(fromCms).toEqual(toTaxTools(data))
    expect(fromCms!.deadlines.find((d) => d.title === 'Instalment tax')?.months).toEqual([4, 6, 9, 12])
    expect(fromCms!.rates.bands.at(-1)).toEqual({ rate: 35 })
  })

  it('drops broken deadline rows and holidays, and keeps unticked boxes', () => {
    const tools = toTaxTools({
      ...data,
      rates: { ...data.rates, deductBeforePaye: { nssf: true, shif: false, housingLevy: false } },
      deadlines: [
        { title: 'PAYE', rule: 'monthly', day: 9, forPreviousMonth: false },
        { title: '', rule: 'monthly', day: 9 },
        { title: 'No month', rule: 'yearly', day: 30 },
        { title: 'Bad rule', rule: 'weekly', day: 1 },
        { title: 'Day 0', rule: 'monthly', day: 0 },
        { title: 'Half link', rule: 'monthly', day: 20, link: { label: 'VAT', to: null } },
      ],
      holidays: [
        { date: '2027-03-10', name: 'Idd-ul-Fitr' },
        { date: '10/03/2027', name: 'Wrong format' },
      ],
    })!
    expect(tools.rates.deductBeforePaye).toEqual({ nssf: true, shif: false, housingLevy: false })
    expect(tools.deadlines).toEqual([
      { title: 'PAYE', rule: 'monthly', day: 9, forPreviousMonth: false },
      { title: 'Half link', rule: 'monthly', day: 20 },
    ])
    expect(tools.holidays).toEqual([{ date: '2027-03-10', name: 'Idd-ul-Fitr' }])
  })

  it('gives null when the rates cannot be used, so the calculator hides', () => {
    expect(toTaxTools(null)).toBeNull()
    expect(toTaxTools({ ...data, rates: { ...data.rates, bands: [] } })).toBeNull()
    expect(toTaxTools({ ...data, rates: { ...data.rates, personalRelief: null } })).toBeNull()
  })

  it('maps the two tool pages', () => {
    const [paye, deadlinesPage] = pagesRes.docs.map((d) => map.toPage(d as Record<string, unknown>))
    const calc = paye!.blocks[0] as PayeCalculatorBlock
    expect(calc.type).toBe('payeCalculator')
    expect(calc.link).toEqual({ label: 'Talk to us about payroll', to: '/contact' })
    expect(calc.secondLink).toEqual({ label: 'Tax deadlines', to: '/tax-deadlines' })
    const list = deadlinesPage!.blocks[0] as TaxDeadlinesBlock
    expect(list.type).toBe('taxDeadlines')
    expect(list.months).toBe(12)
    expect(list.link).toEqual({ label: 'PAYE calculator', to: '/paye-calculator' })
  })
})
