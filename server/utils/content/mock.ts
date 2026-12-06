// server/utils/content/mock.ts
// Phase 1 data: JSON files in server/data. Same shapes the Payload source returns.
import { randomBytes } from 'node:crypto'
import type { Campaign, CaseStudy, Page, Redirect, Service, SiteForm, SiteSettings } from '#shared/types/site'
import { toCaseStudySummary } from '#shared/utils/caseStudies'
import { sortServices, toServiceSummary } from '#shared/utils/services'
import { posts } from '~/data/posts'
import campaigns from '../../data/campaigns.json'
import caseStudiesJson from '../../data/case-studies.json'
import { pages } from '../../data/pages'
import { presets } from '../../data/presets'
import forms from '../../data/forms.json'
import redirects from '../../data/redirects.json'
import servicesJson from '../../data/services.json'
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

const caseStudies = (caseStudiesJson as CaseStudy[]).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

const services = sortServices(servicesJson as Service[])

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
  getSettings: async () => settings as SiteSettings,
  getPresets: async () => presets,
  getCampaigns: async () => campaigns as Campaign[],
  getPage: async (slug) => (pages[slug] ? withForms(pages[slug]) : null),
  listPosts: async () => posts.map(({ paragraphs: _p, ...rest }) => rest),
  getPost: async (slug) => {
    const post = posts.find((p) => p.slug === slug)
    return post ? toPost(post) : null
  },
  listCaseStudies: async () => caseStudies.map(toCaseStudySummary),
  getCaseStudy: async (slug) => caseStudies.find((c) => c.slug === slug) ?? null,
  listServices: async () => services.map(toServiceSummary),
  getService: async (slug) => services.find((s) => s.slug === slug) ?? null,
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
