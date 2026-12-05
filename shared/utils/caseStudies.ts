// shared/utils/caseStudies.ts
// Case study lists: filters for /work, related work under a case study, cards for the home page.
// Pure (unit-tested).
import type { CaseStudy, CaseStudySummary } from '../types/site'

const sortText = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b))

/** The industries and services used across the case studies, for the filter buttons. */
export function caseStudyFilters(list: CaseStudySummary[]): { industries: string[]; services: string[] } {
  return {
    industries: sortText(list.map((c) => c.industry)),
    services: sortText(list.flatMap((c) => c.services)),
  }
}

/** Case studies matching both filters; an empty filter matches everything. */
export function filterCaseStudies(
  list: CaseStudySummary[],
  { industry, service }: { industry?: string; service?: string },
): CaseStudySummary[] {
  return list.filter((c) => (!industry || c.industry === industry) && (!service || c.services.includes(service)))
}

/**
 * Other case studies to show under one: same industry counts most, then each shared service,
 * then the newest. Never the case study itself.
 */
export function relatedCaseStudies(
  list: CaseStudySummary[],
  current: Pick<CaseStudy, 'slug' | 'industry' | 'services'>,
  count = 2,
): CaseStudySummary[] {
  const score = (c: CaseStudySummary) =>
    (c.industry === current.industry ? 2 : 0) + c.services.filter((s) => current.services.includes(s)).length
  return list
    .filter((c) => c.slug !== current.slug)
    .map((c) => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s || b.c.publishedAt.localeCompare(a.c.publishedAt))
    .slice(0, count)
    .map(({ c }) => c)
}

/** Cards for a block: featured first (all of them if "featured"), newest first, up to `limit`. */
export function pickCaseStudies(
  list: CaseStudySummary[],
  show: 'featured' | 'latest' = 'featured',
  limit = 3,
): CaseStudySummary[] {
  const newest = [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const featured = newest.filter((c) => c.featured)
  // "featured" with nothing marked yet still shows something: the newest.
  return (show === 'featured' && featured.length ? featured : newest).slice(0, limit)
}

/** The list fields of a full case study (drops the long sections). */
export function toCaseStudySummary(c: CaseStudy): CaseStudySummary {
  const { slug, title, client, clientLogo, industry, services, summary, cover, facts, featured, publishedAt } = c
  return {
    slug,
    title,
    client,
    industry,
    services,
    summary,
    facts,
    publishedAt,
    ...(clientLogo ? { clientLogo } : {}),
    ...(cover ? { cover } : {}),
    ...(featured ? { featured } : {}),
    ...(c.updatedAt ? { updatedAt: c.updatedAt } : {}),
    ...(c.seo ? { seo: c.seo } : {}),
  }
}
