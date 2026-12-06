// server/utils/content/types.ts
// Where pages, settings, presets, campaigns and posts come from.
// Two implementations: `mock` (JSON files in server/data, used by tests and offline work)
// and `payload` (the CMS). Chosen with NUXT_CONTENT_SOURCE.
import type {
  Campaign,
  CaseStudy,
  CaseStudySummary,
  Page,
  PageSeo,
  Preset,
  Redirect,
  Service,
  ServiceSummary,
  SiteForm,
  SiteSettings,
} from '#shared/types/site'
import type { FormValue } from '#shared/utils/forms'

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
  /** Published case studies, newest first. */
  listCaseStudies(): Promise<CaseStudySummary[]>
  getCaseStudy(slug: string): Promise<CaseStudy | null>
  /** Published services, in their sort order. */
  listServices(): Promise<ServiceSummary[]>
  getService(slug: string): Promise<Service | null>
  listPages(): Promise<PageSummary[]>
  getRedirects(): Promise<Redirect[]>
  getForm(id: string): Promise<SiteForm | null>
  /** Values already validated against the form. */
  submitForm(id: string, values: { field: string; value: FormValue }[]): Promise<void>
  /** "pending" = a "please confirm" email went out; "confirmed" = confirmation is switched off. */
  subscribe(email: string, source: string): Promise<'pending' | 'confirmed'>
  confirmSubscription(token: string): Promise<'confirmed' | 'invalid'>
  unsubscribe(token: string): Promise<'unsubscribed' | 'invalid'>
}
