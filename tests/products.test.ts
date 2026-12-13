import { describe, expect, it } from 'vitest'
import type { Product, ProductPreview, ProductSummary } from '../shared/types/site'
import { productLd } from '../shared/utils/schema'
import { buildSearchIndex, searchEntries } from '../shared/utils/search'
import { shareEyebrow } from '../shared/utils/shareCard'
import { cleanPreview, isOutsideLink, otherProducts, sortProducts, toProductSummary } from '../shared/utils/products'
import { mockSource } from '../server/utils/content/mock'

const item = (slug: string, sortOrder?: number) =>
  ({ slug, title: slug, tagline: '', summary: '', facts: [], sortOrder }) as ProductSummary

const screen = (tab: string, figures = 1, rows = 0) => ({
  tab,
  figures: Array.from({ length: figures }, (_, i) => ({ label: `F${i}`, value: String(i) })),
  rows: Array.from({ length: rows }, (_, i) => ({ label: `R${i}`, value: String(i) })),
})

describe('products', () => {
  it('sorts by order, then by name, with unordered products last', () => {
    const list = [item('pos', 20), item('zeta'), item('hr', 10), item('alpha')]
    expect(sortProducts(list).map((p) => p.slug)).toEqual(['hr', 'pos', 'alpha', 'zeta'])
  })

  it('lists the other products only', () => {
    expect(otherProducts([item('pos', 20), item('hr', 10), item('crm', 30)], 'pos').map((p) => p.slug)).toEqual([
      'hr',
      'crm',
    ])
  })

  it('keeps preview screens that have a tab and something to show, up to five', () => {
    const preview: ProductPreview = {
      tabsLabel: 'Business type',
      screens: [screen('Pharmacy'), screen(' ', 2), screen('Empty', 0, 0), screen('Salon', 0, 2)],
    }
    expect(cleanPreview(preview)?.screens.map((s) => s.tab)).toEqual(['Pharmacy', 'Salon'])
    expect(cleanPreview(preview)?.tabsLabel).toBe('Business type')
    const many = { screens: ['a', 'b', 'c', 'd', 'e', 'f'].map((t) => screen(t)) }
    expect(cleanPreview(many)?.screens).toHaveLength(5)
  })

  it('draws no preview when nothing is filled in', () => {
    expect(cleanPreview(undefined)).toBeUndefined()
    expect(cleanPreview({ tabsLabel: 'Screens', screens: [screen('Empty', 0, 0)] })).toBeUndefined()
  })

  it('keeps list fields and the preview in the summary, drops the long sections', () => {
    const full = {
      ...item('hr', 10),
      category: 'HR & payroll',
      link: { label: 'Request a demo', to: 'https://hr.example.com' },
      screenshot: { src: '/shots/hr.jpg', alt: 'The payroll screen', width: 1600, height: 1000 },
      preview: { screens: [screen('Payroll')] },
      bodyHtml: '<p>Long</p>',
      features: [{ title: 'Payroll' }],
      list: ['Leave'],
      steps: [],
      faqs: [],
    } as Product
    const summary = toProductSummary(full)
    expect(summary).toEqual({
      slug: 'hr',
      title: 'hr',
      tagline: '',
      summary: '',
      facts: [],
      category: 'HR & payroll',
      sortOrder: 10,
      link: { label: 'Request a demo', to: 'https://hr.example.com' },
      screenshot: { src: '/shots/hr.jpg', alt: 'The payroll screen', width: 1600, height: 1000 },
      preview: { screens: [screen('Payroll')] },
    })
  })

  it('opens addresses outside the site in a new tab, site paths in the same tab', () => {
    expect(isOutsideLink('https://hr.example.com')).toBe(true)
    expect(isOutsideLink('//cdn.example.com/x')).toBe(true)
    expect(isOutsideLink('/contact')).toBe(false)
    expect(isOutsideLink('/contact?service=hr')).toBe(false)
  })

  it('describes a product as web software published by the organisation', () => {
    const ld = productLd('https://example.co.ke/', {
      slug: 'hr',
      title: 'NexiHR',
      summary: 'HR and payroll.',
      category: 'HR & payroll',
      link: { to: 'https://hr.example.co.ke' },
    })
    expect(ld).toEqual({
      '@type': 'SoftwareApplication',
      '@id': 'https://example.co.ke/products/hr#product',
      name: 'NexiHR',
      description: 'HR and payroll.',
      url: 'https://example.co.ke/products/hr',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'HR & payroll',
      operatingSystem: 'Web browser',
      publisher: { '@id': 'https://example.co.ke/#organization' },
      sameAs: 'https://hr.example.co.ke',
    })
    // A site path as the main button is not another address for the product.
    expect(
      productLd('https://example.co.ke', { slug: 'x', title: 'X', summary: '', link: { to: '/contact' } }),
    ).not.toHaveProperty('sameAs')
  })

  it('gives search engines the screen picture as the product screenshot', () => {
    const ld = productLd('https://example.co.ke', {
      slug: 'hr',
      title: 'NexiHR',
      summary: '',
      screenshot: { src: '/media/hr-screen.jpg', alt: '' },
    })
    expect(ld.screenshot).toBe('https://example.co.ke/media/hr-screen.jpg')
    expect(productLd('https://example.co.ke', { slug: 'x', title: 'X', summary: '' })).not.toHaveProperty('screenshot')
  })

  it('finds products in quick search by name, tagline or fact; on a tie, before services', () => {
    const index = buildSearchIndex({
      nav: [{ label: 'Products', to: '/products', children: [{ label: 'NexiHR', to: '/products/hr' }] }],
      products: [{ ...item('hr'), title: 'NexiHR', tagline: 'HR and payroll', facts: ['KRA-compliant payroll'] }],
      services: [{ slug: 'outsourcing', title: 'HR outsourcing', summary: 'Payroll run for you' }],
      caseStudies: [],
      posts: [],
    })
    // The menu copy of the product page is dropped; its own entry stays.
    expect(index.filter((e) => e.to === '/products/hr')).toEqual([
      expect.objectContaining({ kind: 'product', title: 'NexiHR', text: 'HR and payroll' }),
    ])
    expect(searchEntries(index, 'payroll').map((e) => e.to)).toEqual(['/products/hr', '/services/outsourcing'])
    expect(searchEntries(index, 'nexihr').map((e) => e.to)).toEqual(['/products/hr'])
    expect(searchEntries(index, 'kra').map((e) => e.to)).toEqual(['/products/hr'])
  })

  it('labels share images with the kind of product', () => {
    expect(shareEyebrow('products', { category: 'HR & payroll' })).toBe('HR & payroll')
    expect(shareEyebrow('products', {})).toBe('Products')
  })

  it('serves the seed products in order, each with a preview and its own page', async () => {
    const list = await mockSource.listProducts()
    expect(list.length).toBeGreaterThan(0)
    expect(list.map((p) => p.slug)).toEqual(sortProducts(list).map((p) => p.slug))
    for (const p of list) {
      expect(p.preview?.screens.length).toBeGreaterThan(1)
      expect(p.tagline.length).toBeLessThanOrEqual(90)
      expect(p.summary.length).toBeLessThanOrEqual(300)
      const full = await mockSource.getProduct(p.slug)
      expect(full?.bodyHtml).toMatch(/^<p>/)
    }
    expect(await mockSource.getProduct('missing')).toBeNull()
  })
})
