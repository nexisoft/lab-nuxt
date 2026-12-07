// shared/utils/paye.ts
// Kenyan PAYE and take-home pay for one month's gross salary, from rates kept in the CMS.
// Order: NSSF (Tier I and II), SHIF and the Housing Levy come off gross pay, the bands are applied
// to what is left, then personal relief is taken off the tax. Pure (unit-tested).
import type { PayeBand, PayrollRates } from '../types/site'

export interface PayeBandLine {
  from: number
  to?: number
  rate: number
  /** The part of taxable pay in this band, and the tax on it. */
  taxed: number
  tax: number
}

export interface PayeResult {
  gross: number
  nssf: number
  nssfTier1: number
  nssfTier2: number
  shif: number
  housingLevy: number
  taxable: number
  taxBeforeRelief: number
  relief: number
  paye: number
  net: number
  bands: PayeBandLine[]
  /** What the employer pays on top: its NSSF and Housing Levy shares. */
  employer: { nssf: number; housingLevy: number; total: number }
}

const pct = (amount: number, rate: number) => (amount * rate) / 100
const cents = (n: number) => Math.round(n * 100) / 100

/** Bands in order, the open-ended one last. */
export const sortBands = (bands: PayeBand[]) =>
  [...bands].sort((a, b) => (a.upTo ?? Number.POSITIVE_INFINITY) - (b.upTo ?? Number.POSITIVE_INFINITY))

export function calculatePaye(grossPay: number, r: PayrollRates): PayeResult {
  const gross = Number.isFinite(grossPay) && grossPay > 0 ? grossPay : 0
  const nssfTier1 = pct(Math.min(gross, r.nssf.lowerLimit), r.nssf.rate)
  const nssfTier2 = pct(Math.max(0, Math.min(gross, r.nssf.upperLimit) - r.nssf.lowerLimit), r.nssf.rate)
  const nssf = nssfTier1 + nssfTier2
  const shif = gross > 0 ? Math.max(r.shif.minimum, pct(gross, r.shif.rate)) : 0
  const housingLevy = pct(gross, r.housingLevy.rate)
  const off = r.deductBeforePaye
  const taxable = Math.max(
    0,
    gross - (off.nssf ? nssf : 0) - (off.shif ? shif : 0) - (off.housingLevy ? housingLevy : 0),
  )

  const bands: PayeBandLine[] = []
  let from = 0
  for (const band of sortBands(r.bands)) {
    if (taxable <= from) break
    const top = band.upTo ?? Number.POSITIVE_INFINITY
    const taxed = Math.min(taxable, top) - from
    bands.push({
      from,
      ...(band.upTo !== undefined ? { to: band.upTo } : {}),
      rate: band.rate,
      taxed,
      tax: pct(taxed, band.rate),
    })
    from = top
  }
  const taxBeforeRelief = bands.reduce((sum, b) => sum + b.tax, 0)
  const relief = Math.min(r.personalRelief, taxBeforeRelief)
  const paye = taxBeforeRelief - relief
  const net = gross - nssf - shif - housingLevy - paye

  return {
    gross: cents(gross),
    nssf: cents(nssf),
    nssfTier1: cents(nssfTier1),
    nssfTier2: cents(nssfTier2),
    shif: cents(shif),
    housingLevy: cents(housingLevy),
    taxable: cents(taxable),
    taxBeforeRelief: cents(taxBeforeRelief),
    relief: cents(relief),
    paye: cents(paye),
    net: cents(net),
    bands: bands.map((b) => ({ ...b, taxed: cents(b.taxed), tax: cents(b.tax) })),
    employer: { nssf: cents(nssf), housingLevy: cents(housingLevy), total: cents(nssf + housingLevy) },
  }
}

/** Rates that can be calculated with: at least one band, the last open-ended, numbers where needed. */
export function ratesProblem(r?: Partial<PayrollRates> | null): string | null {
  if (!r) return 'No payroll rates'
  const bands = sortBands(r.bands ?? [])
  if (!bands.length) return 'No PAYE bands'
  if (bands.at(-1)!.upTo !== undefined) return 'The last PAYE band must have no upper limit'
  if (bands.filter((b) => b.upTo === undefined).length > 1) return 'Only one PAYE band can have no upper limit'
  const nums = [
    r.personalRelief,
    r.nssf?.rate,
    r.nssf?.lowerLimit,
    r.nssf?.upperLimit,
    r.shif?.rate,
    r.housingLevy?.rate,
  ]
  if (nums.some((n) => typeof n !== 'number' || !Number.isFinite(n) || n < 0)) return 'A rate or limit is missing'
  return null
}

/** "KES 83,511": whole shillings for display. */
export const kes = (n: number) => `KES ${Math.round(n).toLocaleString('en-KE')}`
