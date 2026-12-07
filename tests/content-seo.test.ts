// Seed content checks: every page, service, product, case study and post gets a search title and
// description of a usable length, page titles leave the company name to the title template, and
// post HTML uses only what the CMS seed keeps (no tables or images in the body).
import { describe, expect, it } from 'vitest'
import caseStudies from '../server/data/case-studies.json'
import { pages } from '../server/data/pages'
import posts from '../server/data/posts.json'
import products from '../server/data/products.json'
import services from '../server/data/services.json'
import site from '../server/data/site.json'

type Seo = { title?: string; description?: string }
const brand = site.brand.name
const SUFFIX = ` | ${brand}`.length
const fill = (s: string) => s.replace(/\{\{siteName\}\}/g, brand)

// What each page type uses when the SEO fields are empty (see app/pages).
const entries: [string, string, string][] = [
  ...Object.values(pages).map((p) => [`page ${p.slug}`, p.seo?.title ?? p.title, fill(p.seo?.description ?? '')]),
  ...services.map((s) => [
    `service ${s.slug}`,
    (s.seo as Seo)?.title ?? s.title,
    (s.seo as Seo)?.description ?? s.summary,
  ]),
  ...products.map((p) => [
    `product ${p.slug}`,
    (p.seo as Seo)?.title ?? `${p.title}: ${p.tagline}`,
    (p.seo as Seo)?.description ?? p.summary,
  ]),
  ...caseStudies.map((c) => [
    `work ${c.slug}`,
    (c.seo as Seo)?.title ?? c.title,
    (c.seo as Seo)?.description ?? c.summary,
  ]),
  ...posts.map((p) => [`post ${p.slug}`, (p.seo as Seo)?.title ?? p.title, (p.seo as Seo)?.description ?? p.excerpt]),
] as [string, string, string][]

describe('seed content SEO', () => {
  it.each(entries)('%s: title fits in search results', (_, title) => {
    expect(title.length + SUFFIX).toBeLessThanOrEqual(65)
    expect(title).not.toContain(brand)
  })
  it.each(entries)('%s: description is 70–160 characters', (_, __, description) => {
    expect(description.length).toBeGreaterThanOrEqual(70)
    expect(description.length).toBeLessThanOrEqual(160)
  })
  it('no two entries share a title', () => {
    const titles = entries.map((e) => e[1].toLowerCase())
    expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([])
  })
})

describe('seed posts', () => {
  it.each(posts.map((p) => [p.slug, p.html]))('%s uses only tags the CMS seed keeps', (_, html) => {
    const left = html.replace(/<\/?(p|h2|h3|ul|ol|li|strong|b|em|i|code|pre|a)(\s[^>]*)?>/g, '')
    expect(left.match(/<[^>]+>/g) ?? []).toEqual([])
  })
  it('internal links point at pages that exist', () => {
    const known = new Set([
      ...Object.keys(pages).map((s) => (s === 'home' ? '/' : `/${s}`)),
      ...services.map((s) => `/services/${s.slug}`),
      ...products.map((p) => `/products/${p.slug}`),
      ...caseStudies.map((c) => `/work/${c.slug}`),
      ...posts.map((p) => `/blog/${p.slug}`),
      '/blog',
      '/work',
    ])
    const links = posts.flatMap((p) => [...p.html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]!))
    expect(links.filter((l) => !known.has(l))).toEqual([])
  })
})
