// server/utils/content/mock.ts
// Phase 1 data: JSON files in server/data. Same shapes the Payload source returns.
import { randomBytes } from 'node:crypto'
import type {
  Campaign,
  CaseStudy,
  Page,
  Post,
  PostAuthor,
  PostCategory,
  PostSummary,
  Product,
  Redirect,
  Service,
  SiteForm,
  SiteSettings,
} from '#shared/types/site'
import { toCaseStudySummary } from '#shared/utils/caseStudies'
import { cleanMark } from '#shared/utils/mark'
import { cleanPreview, sortProducts, toProductSummary } from '#shared/utils/products'
import { sortServices, toServiceSummary } from '#shared/utils/services'
import { preparePostHtml } from '../postHtml'
import { toTaxTools } from './taxTools'
import authorsJson from '../../data/authors.json'
import campaigns from '../../data/campaigns.json'
import categoriesJson from '../../data/categories.json'
import caseStudiesJson from '../../data/case-studies.json'
import { pages } from '../../data/pages'
import { presets } from '../../data/presets'
import taxToolsJson from '../../data/tax-tools.json'
import forms from '../../data/forms.json'
import postsJson from '../../data/posts.json'
import productsJson from '../../data/products.json'
import redirects from '../../data/redirects.json'
import servicesJson from '../../data/services.json'
import settings from '../../data/site.json'
import type { ContentSource } from './types'

const categories = categoriesJson as PostCategory[]
const authors = authorsJson as PostAuthor[]

// Posts refer to their category and author by slug; the CMS returns the whole record. Do the same.
type MockPost = Omit<Post, 'category' | 'author' | 'toc' | 'readingMinutes'> & { category?: string; author?: string }
const posts: Post[] = (postsJson as MockPost[])
  .map((p) => ({
    ...p,
    ...preparePostHtml(p.html),
    category: categories.find((c) => c.slug === p.category),
    author: authors.find((a) => a.slug === p.author),
  }))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
const toSummary = ({ html: _h, toc: _t, ...rest }: Post): PostSummary => rest

const caseStudies = (caseStudiesJson as CaseStudy[]).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

const services = sortServices(servicesJson as Service[])

const products = sortProducts(
  (productsJson as Product[]).map((p) => {
    const { preview: _preview, ...rest } = p
    const preview = cleanPreview(p.preview)
    return preview ? { ...rest, preview } : rest
  }),
)

const formsById = Object.fromEntries((forms as SiteForm[]).map((f) => [f.id, f]))

/** Mock pages refer to forms by id ("form": "contact"); the CMS returns the whole form. Do the same. */
const withForms = (page: Page): Page => ({
  ...page,
  blocks: page.blocks.map((b) =>
    (b.type === 'contact' || b.type === 'form') && typeof b.form === 'string'
      ? ({ ...b, form: formsById[b.form as string] } as typeof b)
      : b,
  ),
})

// Offline stand-ins for the CMS: submissions and signups are kept in memory and logged,
// so forms and the newsletter can be tried without Payload. Confirmation links go to the console.
const subscribers = new Map<string, { email: string; status: 'pending' | 'confirmed' | 'unsubscribed' }>()

export const mockSource: ContentSource = {
  name: 'mock',
  getSettings: async () => {
    const site = settings as SiteSettings
    return { ...site, brand: { ...site.brand, mark: cleanMark(site.brand.mark) } }
  },
  getPresets: async () => presets,
  getCampaigns: async () => campaigns as Campaign[],
  getPage: async (slug) => (pages[slug] ? withForms(pages[slug]) : null),
  listPosts: async () => posts.map(toSummary),
  getPost: async (slug) => posts.find((p) => p.slug === slug) ?? null,
  listCategories: async () => categories,
  listCaseStudies: async () => caseStudies.map(toCaseStudySummary),
  getCaseStudy: async (slug) => caseStudies.find((c) => c.slug === slug) ?? null,
  listServices: async () => services.map(toServiceSummary),
  getService: async (slug) => services.find((s) => s.slug === slug) ?? null,
  listProducts: async () => products.map(toProductSummary),
  getTaxTools: async () => toTaxTools(taxToolsJson),
  getProduct: async (slug) => products.find((p) => p.slug === slug) ?? null,
  listPages: async () => Object.values(pages).map((p) => ({ slug: p.slug, noindex: p.seo?.noindex })),
  getRedirects: async () => redirects as Redirect[],
  getForm: async (id) => formsById[id] ?? null,
  submitForm: async (id, values) => {
    console.info(`[mock] form "${id}" submitted:`, Object.fromEntries(values.map((v) => [v.field, v.value])))
  },
  subscribe: async (email) => {
    const token = randomBytes(24).toString('base64url')
    const confirm = (settings as SiteSettings).newsletter?.requireConfirmation !== false
    subscribers.set(token, { email, status: confirm ? 'pending' : 'confirmed' })
    console.info(`[mock] ${confirm ? 'confirm' : 'subscribed'} ${email}: /newsletter/confirm?token=${token}`)
    return confirm ? 'pending' : 'confirmed'
  },
  confirmSubscription: async (token) => {
    const sub = subscribers.get(token)
    if (!sub || sub.status === 'unsubscribed') return 'invalid'
    sub.status = 'confirmed'
    return 'confirmed'
  },
  unsubscribe: async (token) => {
    const sub = subscribers.get(token)
    if (!sub) return 'invalid'
    sub.status = 'unsubscribed'
    return 'unsubscribed'
  },
}
