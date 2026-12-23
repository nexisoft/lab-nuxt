// shared/utils/services.ts
// Service lists: groups for the /services page and the Services block, related work and the
// other services in a group under a service page. Pure (unit-tested).
import type { CaseStudySummary, Service, ServiceSummary } from '../types/site'

/** By sort order (services without one go last), then by title. */
export function sortServices<T extends Pick<ServiceSummary, 'title' | 'sortOrder'>>(list: T[]): T[] {
  const order = (s: T) => s.sortOrder ?? Number.POSITIVE_INFINITY
  return [...list].sort((a, b) => order(a) - order(b) || a.title.localeCompare(b.title))
}

/**
 * Services under their group headings. Groups appear in the order of their first service;
 * services without a group come last, under an empty heading.
 */
export function groupServices<T extends Pick<ServiceSummary, 'title' | 'sortOrder' | 'category'>>(
  list: T[],
): { category: string; services: T[] }[] {
  const groups = new Map<string, T[]>()
  for (const s of sortServices(list)) {
    const key = s.category ?? ''
    groups.set(key, [...(groups.get(key) ?? []), s])
  }
  const named = [...groups].filter(([k]) => k).map(([category, services]) => ({ category, services }))
  const loose = groups.get('')
  return loose ? [...named, { category: '', services: loose }] : named
}

/** The case studies tagged with this service (or its title), newest first. */
export function serviceWork(
  caseStudies: CaseStudySummary[],
  service: Pick<Service, 'title' | 'workServices'>,
  count = 3,
): CaseStudySummary[] {
  const tags = service.workServices.length ? service.workServices : [service.title]
  return caseStudies
    .filter((c) => c.services.some((s) => tags.includes(s)))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, count)
}

/** The other services in the same group, for "More in <group>". */
export function siblingServices<T extends Pick<ServiceSummary, 'slug' | 'title' | 'sortOrder' | 'category'>>(
  list: T[],
  service: Pick<Service, 'slug' | 'category'>,
): T[] {
  if (!service.category) return []
  return sortServices(list.filter((s) => s.category === service.category && s.slug !== service.slug))
}

/** The list fields of a full service (drops the long sections). */
export function toServiceSummary(s: Service): ServiceSummary {
  const { slug, title, summary } = s
  return {
    slug,
    title,
    summary,
    ...(s.category ? { category: s.category } : {}),
    ...(s.sortOrder !== undefined ? { sortOrder: s.sortOrder } : {}),
    ...(s.price ? { price: s.price } : {}),
    ...(s.cover ? { cover: s.cover } : {}),
    ...(s.updatedAt ? { updatedAt: s.updatedAt } : {}),
    ...(s.seo ? { seo: s.seo } : {}),
  }
}

/** The contact page address with the service picked in the form's "service" field, if it has one. */
export function enquiryLink(contactPath: string, slug: string): string {
  const [path, hash] = contactPath.split('#')
  const sep = path!.includes('?') ? '&' : '?'
  return `${path}${sep}service=${encodeURIComponent(slug)}${hash ? `#${hash}` : ''}`
}

/** The address of a group on a page: "Accounting & Tax" → "accounting-tax". */
export const groupAnchor = (group: string) =>
  group
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
