import { describe, expect, it } from 'vitest'
import type { Campaign } from '../shared/types/site'
import { cacheSecondsUntil, resolveCampaigns } from '../shared/utils/campaigns'

const at = (iso: string) => Date.parse(iso)

const base = (over: Partial<Campaign>): Campaign => ({
  id: 'x',
  name: 'X',
  status: 'published',
  startsAt: '2026-12-12T00:00:00+03:00',
  endsAt: '2026-12-13T00:00:00+03:00',
  priority: 10,
  ...over,
})

describe('resolveCampaigns', () => {
  const jamhuri = base({ id: 'jamhuri', priority: 20, recurringYearly: true })
  const christmas = base({
    id: 'christmas',
    startsAt: '2026-12-20T00:00:00+03:00',
    endsAt: '2026-12-27T00:00:00+03:00',
    recurringYearly: true,
  })
  const newYear = base({
    id: 'new-year',
    startsAt: '2026-12-31T18:00:00+03:00',
    endsAt: '2027-01-02T00:00:00+03:00',
    recurringYearly: true,
  })

  it('is live from local midnight in Nairobi, not UTC midnight', () => {
    expect(resolveCampaigns([jamhuri], at('2026-12-11T23:59:59+03:00')).active).toEqual([])
    expect(resolveCampaigns([jamhuri], at('2026-12-12T00:00:00+03:00')).active.map((c) => c.id)).toEqual(['jamhuri'])
  })

  it('ends exactly at endsAt (end is exclusive)', () => {
    expect(resolveCampaigns([jamhuri], at('2026-12-13T00:00:00+03:00')).active).toEqual([])
  })

  it('repeats yearly campaigns in later years', () => {
    expect(resolveCampaigns([jamhuri], at('2029-12-12T10:00:00+03:00')).active).toHaveLength(1)
  })

  it('handles a window that crosses New Year', () => {
    expect(resolveCampaigns([newYear], at('2027-01-01T12:00:00+03:00')).active).toHaveLength(1)
    expect(resolveCampaigns([newYear], at('2031-01-01T12:00:00+03:00')).active).toHaveLength(1)
    expect(resolveCampaigns([newYear], at('2031-01-02T00:00:01+03:00')).active).toHaveLength(0)
  })

  it('never shows drafts', () => {
    const draft = base({ status: 'draft' })
    expect(resolveCampaigns([draft], at('2026-12-12T12:00:00+03:00')).active).toEqual([])
  })

  it('sorts overlapping campaigns so the highest priority is last (merged last, wins)', () => {
    const longChristmas = { ...christmas, startsAt: '2026-12-10T00:00:00+03:00' }
    const { active } = resolveCampaigns([jamhuri, longChristmas], at('2026-12-12T12:00:00+03:00'))
    expect(active.map((c) => c.id)).toEqual(['christmas', 'jamhuri'])
  })

  it('reports the next boundary so caches expire exactly on time', () => {
    const now = at('2026-12-11T23:59:20+03:00')
    const { nextBoundary } = resolveCampaigns([jamhuri, christmas], now)
    expect(nextBoundary).toBe(at('2026-12-12T00:00:00+03:00'))
    expect(cacheSecondsUntil(nextBoundary, now)).toBe(40)
  })

  it('ignores invalid dates', () => {
    const broken = base({ startsAt: 'not a date' })
    expect(resolveCampaigns([broken], Date.now())).toEqual({ active: [], nextBoundary: null })
  })
})

describe('cacheSecondsUntil', () => {
  it('caps at the default maximum and never returns less than 1', () => {
    expect(cacheSecondsUntil(null, 0)).toBe(60)
    expect(cacheSecondsUntil(10_000_000, 0)).toBe(60)
    expect(cacheSecondsUntil(100, 0)).toBe(1)
  })
})
