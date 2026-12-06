// shared/utils/search.ts
// Quick search over the site: menu pages, products, services, case studies and blog posts. The index is
// small (a few hundred entries at most), so the browser downloads it once and searches locally.
// Pure (unit-tested).
import type { CaseStudySummary, NavItem, PostSummary, ProductSummary, ServiceSummary } from '../types/site'

export type SearchKind = 'page' | 'product' | 'service' | 'work' | 'post'

export interface SearchEntry {
  kind: SearchKind
  title: string
  /** One line shown under the title: a summary or menu description. */
  text?: string
  to: string
  /** Searched but not shown on its own: product facts, service group, post category, client and industry. */
  tags?: string
}

/** Headings of the result groups. */
export const SEARCH_GROUPS: { kind: SearchKind; label: string }[] = [
  { kind: 'page', label: 'Pages' },
  { kind: 'product', label: 'Products' },
  { kind: 'service', label: 'Services' },
  { kind: 'work', label: 'Work' },
  { kind: 'post', label: 'Blog' },
]

const isInternal = (to: string) => to.startsWith('/') && !to.startsWith('//')

/** Every internal menu link, once, with its description; dropdown columns and their links too. */
export function menuEntries(nav: NavItem[]): SearchEntry[] {
  const seen = new Map<string, SearchEntry>()
  const add = (label: string, to: string, text?: string) => {
    const path = to.split(/[?#]/)[0] || '/'
    if (!isInternal(to) || !label) return
    const known = seen.get(path)
    if (known) {
      known.text ||= text
      return
    }
    seen.set(path, { kind: 'page', title: label, to: path, ...(text ? { text } : {}) })
  }
  for (const item of nav) {
    add(item.label, item.to)
    for (const child of item.children ?? []) {
      add(child.label, child.to, child.description)
      for (const link of child.links ?? []) add(link.label, link.to)
    }
  }
  return [...seen.values()]
}

/** The whole index. Products, services, work and posts link to their own pages, so menu copies of them are dropped. */
export function buildSearchIndex(input: {
  nav: NavItem[]
  products?: ProductSummary[]
  services: ServiceSummary[]
  caseStudies: CaseStudySummary[]
  posts: PostSummary[]
}): SearchEntry[] {
  const products = (input.products ?? []).map<SearchEntry>((p) => ({
    kind: 'product',
    title: p.title,
    text: p.tagline || p.summary,
    to: `/products/${p.slug}`,
    tags: [p.category, p.summary, ...p.facts].filter(Boolean).join(' '),
  }))
  const services = input.services.map<SearchEntry>((s) => ({
    kind: 'service',
    title: s.title,
    text: s.summary,
    to: `/services/${s.slug}`,
    ...(s.category ? { tags: s.category } : {}),
  }))
  const work = input.caseStudies.map<SearchEntry>((c) => ({
    kind: 'work',
    title: c.title,
    text: c.summary,
    to: `/work/${c.slug}`,
    tags: [c.client, c.industry, ...c.services].filter(Boolean).join(' '),
  }))
  const posts = input.posts.map<SearchEntry>((p) => ({
    kind: 'post',
    title: p.title,
    text: p.excerpt,
    to: `/blog/${p.slug}`,
    ...(p.category ? { tags: p.category.name } : {}),
  }))
  const own = new Set([...products, ...services, ...work, ...posts].map((e) => e.to))
  return [...menuEntries(input.nav).filter((e) => !own.has(e.to)), ...products, ...services, ...work, ...posts]
}

/** "Café Accounts" → "cafe accounts": lower case, no accents, so either spelling matches. */
const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
const words = (s: string) =>
  fold(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

/**
 * Entries matching every word typed, best first. A word matches the start of a word in the
 * title, summary or tags ("acc" finds "Accounting"); title matches count most. Ties keep the
 * index order (pages, products, services, work, posts).
 */
export function searchEntries(entries: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const terms = words(query)
  if (!terms.length) return []
  const phrase = terms.join(' ')
  const scored: { entry: SearchEntry; score: number; i: number }[] = []
  entries.forEach((entry, i) => {
    const title = words(entry.title)
    const rest = words(`${entry.text ?? ''} ${entry.tags ?? ''}`)
    let score = 0
    for (const term of terms) {
      if (title.includes(term)) score += 10
      else if (title.some((w) => w.startsWith(term))) score += 6
      else if (rest.some((w) => w.startsWith(term))) score += 2
      else return
    }
    if (title.join(' ').startsWith(phrase)) score += 5
    scored.push({ entry, score, i })
  })
  return scored
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((s) => s.entry)
}

/** Results in labelled groups, best-first inside each; the group holding the best result comes first. */
export function groupResults(results: SearchEntry[]) {
  return SEARCH_GROUPS.map((g) => ({ ...g, items: results.filter((r) => r.kind === g.kind) }))
    .filter((g) => g.items.length)
    .sort((a, b) => results.indexOf(a.items[0]!) - results.indexOf(b.items[0]!))
}
