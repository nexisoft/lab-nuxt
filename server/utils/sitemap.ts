// server/utils/sitemap.ts
// sitemap.xml and robots.txt as pure functions (unit-tested). The routes in server/routes feed them.
import type { PageSummary } from './content/types'

export interface SitemapEntry {
  loc: string
  lastmod?: string
}

const xmlEscape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

type Item = { slug: string; publishedAt?: string; updatedAt?: string; seo?: { noindex?: boolean } }

/**
 * Every indexable page and item, as absolute URLs. Pages marked "Hide from Google" are left out.
 * `sections` maps a path to its items: { blog: posts, work: caseStudies, services, products }.
 */
export function sitemapEntries(
  siteUrl: string,
  pages: PageSummary[],
  sections: Record<string, Item[]> = {},
): SitemapEntry[] {
  const base = siteUrl.replace(/\/$/, '')
  const day = (iso?: string) => (iso && !Number.isNaN(Date.parse(iso)) ? iso.slice(0, 10) : undefined)
  const entries: SitemapEntry[] = pages
    .filter((p) => !p.noindex)
    .map((p) => ({ loc: p.slug === 'home' ? `${base}/` : `${base}/${p.slug}`, lastmod: day(p.updatedAt) }))
  // A listing page (/blog, /work) and one entry per item. The listing is dated by its newest item,
  // unless it is a CMS page already in the list (/services, /products).
  for (const [path, items] of Object.entries(sections)) {
    const visible = items.filter((p) => !p.seo?.noindex)
    if (!visible.length) continue
    const dates = visible.map((p) => day(p.updatedAt ?? p.publishedAt)).filter(Boolean) as string[]
    const listing = `${base}/${path}`
    if (!entries.some((e) => e.loc === listing)) entries.push({ loc: listing, lastmod: dates.sort().at(-1) })
    for (const p of visible) entries.push({ loc: `${listing}/${p.slug}`, lastmod: day(p.updatedAt ?? p.publishedAt) })
  }
  return entries
}

/** Blog category pages with at least one visible post, as page entries dated by their newest post. */
export function categoryPages(
  categories: { slug: string }[],
  posts: { publishedAt: string; updatedAt?: string; category?: { slug: string }; seo?: { noindex?: boolean } }[],
): PageSummary[] {
  return categories.flatMap((c) => {
    const dates = posts
      .filter((p) => p.category?.slug === c.slug && !p.seo?.noindex)
      .map((p) => p.updatedAt ?? p.publishedAt)
      .sort()
    return dates.length ? [{ slug: `blog/category/${c.slug}`, updatedAt: dates.at(-1) }] : []
  })
}

export function sitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((e) => `  <url><loc>${xmlEscape(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** Staging (indexable = false) tells every crawler to stay out; production points them at the sitemap. */
export function robotsTxt(siteUrl: string, indexable: boolean): string {
  if (!indexable) return 'User-agent: *\nDisallow: /\n'
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /_blocks',
    'Disallow: /newsletter/',
    '',
    `Sitemap: ${siteUrl.replace(/\/$/, '')}/sitemap.xml`,
    '',
  ].join('\n')
}
