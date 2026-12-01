// server/utils/content/mock.ts
// Phase 1 data: JSON files in server/data. Same shapes the Payload source returns.
import type { Campaign, Redirect, SiteSettings } from '#shared/types/site'
import { posts } from '~/data/posts'
import campaigns from '../../data/campaigns.json'
import { pages } from '../../data/pages'
import { presets } from '../../data/presets'
import redirects from '../../data/redirects.json'
import settings from '../../data/site.json'
import type { ContentSource, Post } from './types'

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const toPost = (p: (typeof posts)[number]): Post => ({
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  publishedAt: p.publishedAt,
  html: p.paragraphs.map((para) => `<p>${escape(para)}</p>`).join(''),
})

export const mockSource: ContentSource = {
  name: 'mock',
  getSettings: async () => settings as SiteSettings,
  getPresets: async () => presets,
  getCampaigns: async () => campaigns as Campaign[],
  getPage: async (slug) => pages[slug] ?? null,
  listPosts: async () => posts.map(({ paragraphs: _p, ...rest }) => rest),
  getPost: async (slug) => {
    const post = posts.find((p) => p.slug === slug)
    return post ? toPost(post) : null
  },
  listPages: async () => Object.values(pages).map((p) => ({ slug: p.slug, noindex: p.seo?.noindex })),
  getRedirects: async () => redirects as Redirect[],
}
