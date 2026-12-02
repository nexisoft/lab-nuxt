// server/utils/sitemap.ts
// sitemap.xml and robots.txt as pure functions (unit-tested). The routes in server/routes feed them.
import type { PageSummary, Post } from './content/types'

export interface SitemapEntry {
  loc: string
  lastmod?: string
}

const xmlEscape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

/** Every indexable page and post, as absolute URLs. Pages marked "Hide from Google" are left out. */
export function sitemapEntries(
  siteUrl: string,
  pages: PageSummary[],
  posts: Pick<Post, 'slug' | 'publishedAt' | 'updatedAt' | 'seo'>[],
): SitemapEntry[] {
  const base = siteUrl.replace(/\/$/, '')
  const day = (iso?: string) => (iso && !Number.isNaN(Date.parse(iso)) ? iso.slice(0, 10) : undefined)
  const entries: SitemapEntry[] = pages
    .filter((p) => !p.noindex)
    .map((p) => ({ loc: p.slug === 'home' ? `${base}/` : `${base}/${p.slug}`, lastmod: day(p.updatedAt) }))
  const visiblePosts = posts.filter((p) => !p.seo?.noindex)
  if (visiblePosts.length) {
    entries.push({ loc: `${base}/blog`, lastmod: day(visiblePosts[0]?.updatedAt ?? visiblePosts[0]?.publishedAt) })
    for (const p of visiblePosts) {
      entries.push({ loc: `${base}/blog/${p.slug}`, lastmod: day(p.updatedAt ?? p.publishedAt) })
    }
  }
  return entries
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
