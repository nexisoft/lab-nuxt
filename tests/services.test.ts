import { describe, expect, it } from 'vitest'
import type { CaseStudySummary, Service, ServiceSummary } from '../shared/types/site'
import { serviceLd, faqLd } from '../shared/utils/schema'
import {
  enquiryLink,
  groupServices,
  serviceWork,
  siblingServices,
  sortServices,
  toServiceSummary,
  groupAnchor,
} from '../shared/utils/services'

const svc = (slug: string, category?: string, sortOrder?: number) =>
  ({ slug, title: slug, summary: '', ...(category ? { category } : {}), sortOrder }) as ServiceSummary

const list = [
  svc('tax', 'Accounting & Tax', 40),
  svc('websites', 'Software', 20),
  svc('custom', 'Software', 10),
  svc('accounting', 'Accounting & Tax', 30),
  svc('misc'),
  svc('audit', 'Audit'),
]

describe('services', () => {
  it('sorts by order, then by title, with unordered services last', () => {
    expect(sortServices(list).map((s) => s.slug)).toEqual(['custom', 'websites', 'accounting', 'tax', 'audit', 'misc'])
  })

  it('groups services in the order of their first service, ungrouped ones last', () => {
    expect(groupServices(list).map((g) => [g.category, g.services.map((s) => s.slug)])).toEqual([
      ['Software', ['custom', 'websites']],
      ['Accounting & Tax', ['accounting', 'tax']],
      ['Audit', ['audit']],
      ['', ['misc']],
    ])
  })

  it('lists the other services in the same group only', () => {
    expect(siblingServices(list, { slug: 'tax', category: 'Accounting & Tax' }).map((s) => s.slug)).toEqual([
      'accounting',
    ])
    expect(siblingServices(list, { slug: 'misc' })).toEqual([])
  })

  it('finds related work by the service tags, or by the title when there are none', () => {
    const cs = (slug: string, services: string[], publishedAt: string) =>
      ({ slug, services, publishedAt }) as CaseStudySummary
    const work = [
      cs('a', ['Websites'], '2026-01-01'),
      cs('b', ['Payments', 'Websites'], '2026-05-01'),
      cs('c', ['Custom software'], '2026-03-01'),
    ]
    expect(serviceWork(work, { title: 'Websites', workServices: [] }).map((c) => c.slug)).toEqual(['b', 'a'])
    expect(
      serviceWork(work, { title: 'APIs', workServices: ['Payments', 'Custom software'] }).map((c) => c.slug),
    ).toEqual(['b', 'c'])
    expect(serviceWork(work, { title: 'Websites', workServices: [] }, 1)).toHaveLength(1)
  })

  it('keeps only the list fields in a summary', () => {
    const full: Service = {
      slug: 'tax',
      title: 'Tax',
      summary: 'PAYE, VAT and more',
      category: 'Accounting & Tax',
      sortOrder: 0,
      bodyHtml: '<p>Long</p>',
      includes: [],
      steps: [],
      faqs: [],
      workServices: [],
    }
    expect(toServiceSummary(full)).toEqual({
      slug: 'tax',
      title: 'Tax',
      summary: 'PAYE, VAT and more',
      category: 'Accounting & Tax',
      sortOrder: 0,
    })
  })

  it('links to the contact page with the service picked, keeping any query or anchor', () => {
    expect(enquiryLink('/contact', 'tax')).toBe('/contact?service=tax')
    expect(enquiryLink('/contact?ref=x', 'tax')).toBe('/contact?ref=x&service=tax')
    expect(enquiryLink('/contact#form', 'tax')).toBe('/contact?service=tax#form')
  })

  it('describes a service for Google, provided by the organisation', () => {
    const ld = serviceLd('https://acme.co.ke/', { slug: 'tax', title: 'Tax', summary: 'PAYE', category: 'Accounting' })
    expect(ld).toEqual({
      '@type': 'Service',
      '@id': 'https://acme.co.ke/services/tax#service',
      name: 'Tax',
      description: 'PAYE',
      url: 'https://acme.co.ke/services/tax',
      serviceType: 'Accounting',
      provider: { '@id': 'https://acme.co.ke/#organization' },
    })
    expect(faqLd([{ items: [] }])).toBeNull()
  })
})

describe('group anchors', () => {
  it('turns a group name into an address part', () => {
    expect(groupAnchor('Accounting & Tax')).toBe('accounting-tax')
    expect(groupAnchor('People, Data & Growth')).toBe('people-data-growth')
    expect(groupAnchor('')).toBe('')
  })
})
