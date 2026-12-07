// server/utils/content/types.ts
// Where pages, settings, presets, campaigns and posts come from.
// Two implementations: `mock` (JSON files in server/data, used by tests and offline work)
// and `payload` (the CMS). Chosen with NUXT_CONTENT_SOURCE.
import type {
  Campaign,
  CaseStudy,
  CaseStudySummary,
  Page,
  Post,
  PostCategory,
  PostSummary,
  Preset,
  Product,
  ProductSummary,
  Redirect,
  Service,
  ServiceSummary,
  SiteForm,
  SiteSettings,
  TaxTools,
} from '#shared/types/site'
import type { FormValue } from '#shared/utils/forms'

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
  /** Published posts, newest first. */
  listPosts(): Promise<PostSummary[]>
  getPost(slug: string): Promise<Post | null>
  /** Blog categories, in the order editors set. */
  listCategories(): Promise<PostCategory[]>
  /** Published case studies, newest first. */
  listCaseStudies(): Promise<CaseStudySummary[]>
  getCaseStudy(slug: string): Promise<CaseStudy | null>
  /** Published services, in their sort order. */
  listServices(): Promise<ServiceSummary[]>
  getService(slug: string): Promise<Service | null>
  /** Published products, in their sort order. */
  listProducts(): Promise<ProductSummary[]>
  getProduct(slug: string): Promise<Product | null>
  listPages(): Promise<PageSummary[]>
  getRedirects(): Promise<Redirect[]>
  getForm(id: string): Promise<SiteForm | null>
  /** Payroll rates and tax deadline rules (Kenya), or null when the rates can't be used. */
  getTaxTools(): Promise<TaxTools | null>
  /** Values already validated against the form. */
  submitForm(id: string, values: { field: string; value: FormValue }[]): Promise<void>
  /** "pending" = a "please confirm" email went out; "confirmed" = confirmation is switched off. */
  subscribe(email: string, source: string): Promise<'pending' | 'confirmed'>
  confirmSubscription(token: string): Promise<'confirmed' | 'invalid'>
  unsubscribe(token: string): Promise<'unsubscribed' | 'invalid'>
}
