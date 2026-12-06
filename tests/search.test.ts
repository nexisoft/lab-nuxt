import { describe, expect, it } from 'vitest'
import { buildSearchIndex, groupResults, menuEntries, searchEntries, type SearchEntry } from '../shared/utils/search'
import type { CaseStudySummary, NavItem, PostSummary, ServiceSummary } from '../shared/types/site'

const nav: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'Services',
    to: '/services',
    allLabel: 'All services',
    children: [
      {
        label: 'Accounting & Tax',
        to: '/services#accounting',
        links: [
          { label: 'Bookkeeping', to: '/services/bookkeeping' },
          { label: 'Tax returns', to: '/services/tax' },
        ],
      },
    ],
  },
  {
    label: 'Products',
    to: '/products',
    children: [{ label: 'Payroll app', to: '/products/payroll', description: 'PAYE, NSSF and SHIF in one run' }],
  },
  { label: 'Partner portal', to: 'https://portal.example.com' },
  { label: 'Contact', to: '/contact?from=menu' },
]

const services = [
  { slug: 'bookkeeping', title: 'Bookkeeping', category: 'Accounting & Tax', summary: 'Monthly books, reconciled.' },
  {
    slug: 'tax',
    title: 'Tax returns',
    category: 'Accounting & Tax',
    summary: 'VAT, PAYE and income tax filed on time.',
  },
] as ServiceSummary[]
const caseStudies = [
  {
    slug: 'yard',
    title: 'A yard system that tracks every container',
    client: 'Bandari Yard',
    industry: 'Logistics',
    services: ['Custom software'],
    summary: 'Gate-in to gate-out.',
    facts: [],
  },
] as unknown as CaseStudySummary[]
const posts = [
  {
    slug: 'etims',
    title: 'eTIMS for small businesses',
    excerpt: 'What to set up before your first invoice.',
    category: { slug: 'tax', name: 'Tax & accounting' },
    publishedAt: '2026-11-01',
  },
] as PostSummary[]

const index = buildSearchIndex({ nav, services, caseStudies, posts })
const titles = (list: SearchEntry[]) => list.map((e) => e.title)

describe('search index', () => {
  it('lists each internal menu page once, without query or hash, with its description', () => {
    expect(menuEntries(nav)).toEqual([
      { kind: 'page', title: 'Home', to: '/' },
      { kind: 'page', title: 'Services', to: '/services' },
      { kind: 'page', title: 'Bookkeeping', to: '/services/bookkeeping' },
      { kind: 'page', title: 'Tax returns', to: '/services/tax' },
      { kind: 'page', title: 'Products', to: '/products' },
      { kind: 'page', title: 'Payroll app', to: '/products/payroll', text: 'PAYE, NSSF and SHIF in one run' },
      { kind: 'page', title: 'Contact', to: '/contact' },
    ])
  })

  it('drops menu copies of services, work and posts (they have their own entries)', () => {
    expect(index.filter((e) => e.to === '/services/tax')).toEqual([
      expect.objectContaining({ kind: 'service', text: 'VAT, PAYE and income tax filed on time.' }),
    ])
    expect(index.map((e) => e.kind)).toEqual([
      'page',
      'page',
      'page',
      'page',
      'page',
      'service',
      'service',
      'work',
      'post',
    ])
  })
})

describe('searchEntries', () => {
  it('needs every word typed, matching the start of words', () => {
    expect(titles(searchEntries(index, 'tax ret'))).toEqual(['Tax returns'])
    expect(titles(searchEntries(index, 'book'))).toEqual(['Bookkeeping'])
    expect(searchEntries(index, 'ookkeeping')).toEqual([])
    expect(searchEntries(index, '   ')).toEqual([])
  })

  it('ranks title matches above summary and tag matches', () => {
    // "Tax returns" has tax in its title. Bookkeeping (its group) and the post (its category) only
    // in their tags: a tie, so index order decides, services before posts.
    expect(titles(searchEntries(index, 'tax'))).toEqual(['Tax returns', 'Bookkeeping', 'eTIMS for small businesses'])
  })

  it('finds case studies by client and industry, and ignores case and accents', () => {
    expect(titles(searchEntries(index, 'bandari'))).toEqual(['A yard system that tracks every container'])
    expect(titles(searchEntries(index, 'LOGISTICS'))).toEqual(['A yard system that tracks every container'])
    expect(titles(searchEntries(index, 'pàyroll'))).toEqual(['Payroll app'])
  })

  it('stops at the limit', () => {
    expect(searchEntries(index, 'a', 2)).toHaveLength(2)
  })
})

describe('groupResults', () => {
  it('labels groups and puts the group with the best result first', () => {
    const groups = groupResults(searchEntries(index, 'paye'))
    expect(groups.map((g) => [g.label, titles(g.items)])).toEqual([
      ['Pages', ['Payroll app']],
      ['Services', ['Tax returns']],
    ])
    const etims = groupResults(searchEntries(index, 'etims'))
    expect(etims.map((g) => g.label)).toEqual(['Blog'])
  })
})
