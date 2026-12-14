import { describe, expect, it } from 'vitest'
import siteJson from '../server/data/site.json'
import { isAssetPath, matchRedirect, normalizePath } from '../server/utils/redirects'
import { robotsTxt, sitemapEntries, sitemapXml } from '../server/utils/sitemap'
import type { Block, FaqBlock, Redirect, SiteSettings } from '../shared/types/site'
import { articleLd, breadcrumbLd, faqLd, jsonLdScript, organizationLd } from '../shared/utils/schema'
import { absoluteUrl, firstBlockImage, isIndexable, pickShareImage } from '../shared/utils/seo'

const SITE = 'https://acme.co.ke/'

describe('sitemap', () => {
  const pages = [
    { slug: 'home', updatedAt: '2026-11-30T10:00:00.000Z' },
    { slug: 'services' },
    { slug: 'thank-you', noindex: true },
  ]
  const posts = [
    { slug: 'new', publishedAt: '2026-11-20T08:00:00Z', updatedAt: '2026-11-25T08:00:00Z' },
    { slug: 'hidden', publishedAt: '2026-11-01T08:00:00Z', seo: { noindex: true } },
  ]

  it('lists indexable pages and posts as absolute URLs, home as /', () => {
    expect(sitemapEntries(SITE, pages, { blog: posts })).toEqual([
      { loc: 'https://acme.co.ke/', lastmod: '2026-11-30' },
      { loc: 'https://acme.co.ke/services', lastmod: undefined },
      { loc: 'https://acme.co.ke/blog', lastmod: '2026-11-25' },
      { loc: 'https://acme.co.ke/blog/new', lastmod: '2026-11-25' },
    ])
  })

  it('lists case studies under /work after the blog', () => {
    const work = [{ slug: 'yard', publishedAt: '2026-10-01T08:00:00Z' }]
    expect(sitemapEntries(SITE, [], { blog: [], work })).toEqual([
      { loc: 'https://acme.co.ke/work', lastmod: '2026-10-01' },
      { loc: 'https://acme.co.ke/work/yard', lastmod: '2026-10-01' },
    ])
  })

  it('adds service pages without listing /services twice when it is a CMS page', () => {
    const services = [
      { slug: 'websites', updatedAt: '2026-09-01T08:00:00Z' },
      { slug: 'apis', updatedAt: '2026-12-02T08:00:00Z' },
      { slug: 'draft-like', seo: { noindex: true } },
    ]
    expect(sitemapEntries(SITE, [{ slug: 'services' }], { services })).toEqual([
      { loc: 'https://acme.co.ke/services', lastmod: undefined },
      { loc: 'https://acme.co.ke/services/websites', lastmod: '2026-09-01' },
      { loc: 'https://acme.co.ke/services/apis', lastmod: '2026-12-02' },
    ])
    // Without the CMS page, the listing is dated by its newest service.
    expect(sitemapEntries(SITE, [], { services })[0]).toEqual({
      loc: 'https://acme.co.ke/services',
      lastmod: '2026-12-02',
    })
  })

  it('leaves out the blog when there are no posts', () => {
    expect(sitemapEntries(SITE, [{ slug: 'home' }], { blog: [] }).map((e) => e.loc)).toEqual(['https://acme.co.ke/'])
  })

  it('writes valid, escaped XML', () => {
    const xml = sitemapXml([{ loc: 'https://acme.co.ke/a&b', lastmod: '2026-12-01' }])
    expect(xml).toContain('<loc>https://acme.co.ke/a&amp;b</loc><lastmod>2026-12-01</lastmod>')
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
  })
})

describe('robots.txt', () => {
  it('production allows crawling and points at the sitemap', () => {
    const txt = robotsTxt(SITE, true)
    expect(txt).toContain('Allow: /')
    expect(txt).toContain('Disallow: /api/')
    expect(txt).toContain('Sitemap: https://acme.co.ke/sitemap.xml')
  })

  it('staging blocks everything', () => {
    expect(robotsTxt(SITE, false)).toBe('User-agent: *\nDisallow: /\n')
  })

  it('reads NUXT_PUBLIC_INDEXABLE=false as false', () => {
    expect([isIndexable(true), isIndexable('true'), isIndexable(false), isIndexable('false')]).toEqual([
      true,
      true,
      false,
      false,
    ])
  })
})

describe('redirects', () => {
  const list: Redirect[] = [
    { from: '/our-services', to: '/services', permanent: true },
    { from: '/promo', to: 'https://shop.example.com/sale', permanent: false },
    { from: '/loop', to: '/loop/', permanent: true },
  ]

  it('matches ignoring case, trailing slash and query string', () => {
    expect(matchRedirect(list, '/Our-Services/?utm=x')?.to).toBe('/services')
    expect(matchRedirect(list, '/promo')?.permanent).toBe(false)
  })

  it('returns null for unknown paths and for a redirect to itself', () => {
    expect(matchRedirect(list, '/services')).toBeNull()
    expect(matchRedirect(list, '/loop')).toBeNull()
  })

  it('normalizes paths', () => {
    expect(normalizePath('/')).toBe('/')
    expect(normalizePath('/A/B/?x=1#top')).toBe('/a/b')
  })

  it('looks up old page addresses with an extension, not scripts, styles, images or fonts', () => {
    for (const p of ['/sitemap.php', '/about.html', '/index.php?id=3', '/files/profile.pdf', '/old-page']) {
      expect(isAssetPath(p), p).toBe(false)
    }
    for (const p of [
      '/_nuxt/app.js',
      '/api/health',
      '/favicon.ico',
      '/og/blog/x.png?v=1',
      '/sitemap.xml',
      '/fonts/a.woff2',
    ]) {
      expect(isAssetPath(p), p).toBe(true)
    }
  })
})

describe('share image', () => {
  const png = { src: '/media/a.png', alt: 'A' }
  const svg = { src: '/samples/coast.svg', alt: '' }

  it('takes the first image social networks can show (no SVG)', () => {
    expect(pickShareImage(undefined, svg, png)).toEqual(png)
    expect(pickShareImage(svg)).toBeUndefined()
  })

  it('finds the first hero, slide or banner image', () => {
    const blocks = [
      { id: '1', type: 'stats', items: [] },
      { id: '2', type: 'hero', variant: 'slider', heading: 'x', slides: [{ id: 's', heading: 'h', image: png }] },
    ] as Block[]
    expect(firstBlockImage(blocks)).toEqual(png)
  })

  it('makes relative URLs absolute and keeps absolute ones', () => {
    expect(absoluteUrl(SITE, '/media/a.png')).toBe('https://acme.co.ke/media/a.png')
    expect(absoluteUrl(SITE, 'https://cms.acme.co.ke/a.png')).toBe('https://cms.acme.co.ke/a.png')
  })
})

describe('structured data', () => {
  const settings = {
    ...siteJson,
    socials: [{ name: 'LinkedIn', url: 'https://linkedin.com/company/acme' }],
  } as SiteSettings

  it('describes the business with contact details and social profiles', () => {
    const org = organizationLd({ ...settings, seo: { organizationType: 'LocalBusiness' } }, SITE)
    expect(org['@type']).toBe('LocalBusiness')
    expect(org['@id']).toBe('https://acme.co.ke/#organization')
    expect(org.telephone).toBe(settings.contact.phone)
    expect(org.sameAs).toEqual(settings.socials.map((s) => s.url))
  })

  it('falls back to Organization for an unknown type', () => {
    expect(organizationLd({ ...settings, seo: { organizationType: 'Spaceship' } }, SITE)['@type']).toBe('Organization')
  })

  it('builds breadcrumbs from the path', () => {
    const crumbs = breadcrumbLd(SITE, '/blog/my-post', 'My post') as { itemListElement: { name: string }[] }
    expect(crumbs.itemListElement.map((i) => i.name)).toEqual(['Home', 'Blog', 'My post'])
    expect(breadcrumbLd(SITE, '/', 'Home')).toBeNull()
  })

  it('merges all FAQ blocks into one FAQPage', () => {
    const faq = (q: string) => ({ id: q, type: 'faq', heading: 'FAQ', items: [{ q, a: 'Yes.' }] }) as FaqBlock
    const ld = faqLd([faq('One?'), faq('Two?')]) as { mainEntity: unknown[] }
    expect(ld.mainEntity).toHaveLength(2)
    expect(faqLd([])).toBeNull()
  })

  it('describes a blog post', () => {
    const ld = articleLd(SITE, { title: 'T', excerpt: 'E', publishedAt: '2026-11-01', slug: 't' })
    expect(ld).toMatchObject({ '@type': 'BlogPosting', headline: 'T', dateModified: '2026-11-01' })
  })

  it('cannot be broken out of with </script>', () => {
    const out = jsonLdScript([{ name: '</script><script>alert(1)</script>' }])
    expect(out).not.toContain('</script>')
    expect(JSON.parse(out)['@graph'][0].name).toBe('</script><script>alert(1)</script>')
  })
})
