// server/utils/content/types.ts
// Where pages, settings, presets, campaigns and posts come from.
// Two implementations: `mock` (JSON files in server/data, used by tests and offline work)
// and `payload` (the CMS). Chosen with NUXT_CONTENT_SOURCE.
import type { Campaign, Page, PageSeo, Preset, Redirect, SiteSettings } from '#shared/types/site'

export interface Post {
  slug: string
  title: string
  excerpt: string
  publishedAt: string
  /** Trusted HTML from the CMS editor. */
  html: string
  cover?: { src: string; alt: string }
  updatedAt?: string
  seo?: PageSeo
}

/** What the sitemap needs to know about a page. */
export interface PageSummary {
  slug: string
  updatedAt?: string
  noindex?: boolean
}

export interface ContentSource {
  name: 'mock' | 'payload'
  getSettings(): Promise<SiteSettings>
  getPresets(): Promise<Record<string, Preset>>
  getCampaigns(): Promise<Campaign[]>
  getPage(slug: string): Promise<Page | null>
  listPosts(): Promise<Omit<Post, 'html'>[]>
  getPost(slug: string): Promise<Post | null>
  listPages(): Promise<PageSummary[]>
  getRedirects(): Promise<Redirect[]>
}
