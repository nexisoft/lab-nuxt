import { describe, expect, it } from 'vitest'
import type { CaseStudy, CaseStudySummary } from '../shared/types/site'
import {
  caseStudyFilters,
  filterCaseStudies,
  pickCaseStudies,
  relatedCaseStudies,
  toCaseStudySummary,
} from '../shared/utils/caseStudies'
import caseStudies from '../server/data/case-studies.json'

const cs = (slug: string, industry: string, services: string[], publishedAt: string, featured = false) =>
  ({
    slug,
    title: slug,
    client: slug,
    industry,
    services,
    summary: '',
    facts: [],
    publishedAt,
    featured,
  }) as CaseStudySummary

const list = [
  cs('yard', 'Logistics', ['Custom software'], '2026-03-01', true),
  cs('lab', 'Construction', ['Custom software', 'Cloud hosting'], '2026-05-01'),
  cs('shop', 'Retail', ['Custom software', 'Point of sale'], '2026-01-01', true),
  cs('depot', 'Logistics', ['Websites'], '2025-11-01'),
]

describe('case study filters', () => {
  it('lists each industry and service once, sorted', () => {
    expect(caseStudyFilters(list)).toEqual({
      industries: ['Construction', 'Logistics', 'Retail'],
      services: ['Cloud hosting', 'Custom software', 'Point of sale', 'Websites'],
    })
  })
  it('filters by industry, by service, or both', () => {
    expect(filterCaseStudies(list, { industry: 'Logistics' }).map((c) => c.slug)).toEqual(['yard', 'depot'])
    expect(filterCaseStudies(list, { service: 'Point of sale' }).map((c) => c.slug)).toEqual(['shop'])
    expect(filterCaseStudies(list, { industry: 'Logistics', service: 'Websites' }).map((c) => c.slug)).toEqual([
      'depot',
    ])
    expect(filterCaseStudies(list, {})).toHaveLength(4)
  })
})

describe('related case studies', () => {
  it('prefers the same industry, then shared services, then the newest, never itself', () => {
    expect(relatedCaseStudies(list, list[0]!).map((c) => c.slug)).toEqual(['depot', 'lab'])
    expect(relatedCaseStudies(list, list[2]!, 3).map((c) => c.slug)).toEqual(['lab', 'yard', 'depot'])
  })
})

describe('picking cards for a block', () => {
  it('shows the featured ones, newest first', () => {
    expect(pickCaseStudies(list).map((c) => c.slug)).toEqual(['yard', 'shop'])
  })
  it('shows the newest when asked, or when nothing is featured yet', () => {
    expect(pickCaseStudies(list, 'latest', 2).map((c) => c.slug)).toEqual(['lab', 'yard'])
    expect(
      pickCaseStudies(
        list.map((c) => ({ ...c, featured: false })),
        'featured',
        1,
      ).map((c) => c.slug),
    ).toEqual(['lab'])
  })
})

describe('case study data', () => {
  it('has the fields every page needs', () => {
    for (const c of caseStudies as CaseStudy[]) {
      expect(c.slug).toMatch(/^[a-z0-9-]+$/)
      expect(c.title && c.client && c.industry && c.summary && c.challengeHtml && c.solutionHtml).toBeTruthy()
      expect(c.facts.length).toBeLessThanOrEqual(4)
    }
  })
  it('keeps list fields only in summaries', () => {
    const summary = toCaseStudySummary((caseStudies as CaseStudy[])[0]!)
    expect(summary).not.toHaveProperty('challengeHtml')
    expect(summary).toHaveProperty('facts')
  })
})
