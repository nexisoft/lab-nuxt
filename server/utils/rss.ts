// server/utils/rss.ts
// The blog as an RSS 2.0 feed (/rss.xml), so readers and tools can follow new posts. Pure (unit-tested).
import type { PostSummary } from '#shared/types/site'

const xmlEscape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!)

/** RFC 822 date, as RSS expects: "Sat, 28 Nov 2026 08:00:00 GMT". */
const rssDate = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? undefined : d.toUTCString()
}

export function rssXml(opts: {
  siteUrl: string
  title: string
  description?: string
  posts: Pick<PostSummary, 'slug' | 'title' | 'excerpt' | 'publishedAt' | 'category' | 'author' | 'seo'>[]
  limit?: number
}): string {
  const base = opts.siteUrl.replace(/\/$/, '')
  const visible = opts.posts.filter((p) => !p.seo?.noindex).slice(0, opts.limit ?? 20)
  const items = visible.map((p) => {
    const url = `${base}/blog/${p.slug}`
    const date = rssDate(p.publishedAt)
    return [
      '    <item>',
      `      <title>${xmlEscape(p.title)}</title>`,
      `      <link>${xmlEscape(url)}</link>`,
      `      <guid isPermaLink="true">${xmlEscape(url)}</guid>`,
      date ? `      <pubDate>${date}</pubDate>` : '',
      `      <description>${xmlEscape(p.excerpt)}</description>`,
      p.category ? `      <category>${xmlEscape(p.category.name)}</category>` : '',
      p.author ? `      <dc:creator>${xmlEscape(p.author.name)}</dc:creator>` : '',
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n')
  })
  const lastBuild = visible[0] ? rssDate(visible[0].publishedAt) : undefined
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${xmlEscape(opts.title)}</title>`,
    `    <link>${xmlEscape(`${base}/blog`)}</link>`,
    `    <description>${xmlEscape(opts.description ?? opts.title)}</description>`,
    '    <language>en</language>',
    `    <atom:link href="${xmlEscape(`${base}/rss.xml`)}" rel="self" type="application/rss+xml"/>`,
    lastBuild ? `    <lastBuildDate>${lastBuild}</lastBuildDate>` : '',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((l) => l !== '')
    .join('\n')
    .concat('\n')
}
