// shared/utils/schema.ts
// schema.org structured data (JSON-LD) so Google understands the business, pages, FAQs and posts.
// Plain objects built from CMS content; pages print them with useHead. Pure (unit-tested).
import type { FaqBlock, Image, PostAuthor, SiteSettings } from '../types/site'
import { openingHoursLd } from './hours'
import { absoluteUrl } from './seo'

type Thing = Record<string, unknown>

const ORG_TYPES = ['Organization', 'LocalBusiness', 'ProfessionalService', 'NGO', 'EducationalOrganization']
/** schema.org only allows opening hours on a place you can visit. */
const HAS_HOURS = ['LocalBusiness', 'ProfessionalService']

export function organizationLd(settings: SiteSettings, siteUrl: string, logo?: Image): Thing {
  const base = siteUrl.replace(/\/$/, '')
  const type = settings.seo?.organizationType
  const { contact } = settings
  const ldType = type && ORG_TYPES.includes(type) ? type : 'Organization'
  const hours = HAS_HOURS.includes(ldType) ? openingHoursLd(contact?.openingHours) : []
  return {
    '@type': ldType,
    '@id': `${base}/#organization`,
    name: settings.brand.name,
    url: `${base}/`,
    description: settings.brand.description,
    ...(logo ? { logo: absoluteUrl(base, logo.src) } : {}),
    ...(contact?.email ? { email: contact.email } : {}),
    ...(contact?.phone ? { telephone: contact.phone } : {}),
    ...(contact?.address ? { address: { '@type': 'PostalAddress', streetAddress: contact.address } } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(settings.socials?.length ? { sameAs: settings.socials.map((s) => s.url).filter(Boolean) } : {}),
  }
}

export function websiteLd(settings: SiteSettings, siteUrl: string): Thing {
  const base = siteUrl.replace(/\/$/, '')
  return {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    url: `${base}/`,
    name: settings.brand.name,
    publisher: { '@id': `${base}/#organization` },
  }
}

/** Home › Services › … — one item per path segment, the last one named after the page. */
export function breadcrumbLd(siteUrl: string, path: string, title: string, homeName = 'Home'): Thing | null {
  const base = siteUrl.replace(/\/$/, '')
  const parts = path.split('/').filter(Boolean)
  if (!parts.length) return null
  const items = [{ name: homeName, url: `${base}/` }]
  parts.forEach((part, i) => {
    const url = `${base}/${parts.slice(0, i + 1).join('/')}`
    const name = i === parts.length - 1 ? title : part.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
    items.push({ name, url })
  })
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  }
}

/** A breadcrumb trail given item by item (when the address does not spell it out): Home first. */
export function breadcrumbItemsLd(siteUrl: string, items: { name: string; path: string }[], homeName = 'Home'): Thing {
  const base = siteUrl.replace(/\/$/, '')
  const all = [{ name: homeName, path: '/' }, ...items]
  return {
    '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.path === '/' ? `${base}/` : `${base}${it.path}`,
    })),
  }
}

/** All FAQ blocks (or lists) on a page as one FAQPage (Google allows one per page). */
export function faqLd(blocks: Pick<FaqBlock, 'items'>[]): Thing | null {
  const items = blocks.flatMap((b) => b.items)
  if (!items.length) return null
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  }
}

/** A person, e.g. a post's author; tied to the organisation they work for. */
export function personLd(siteUrl: string, person: PostAuthor): Thing {
  const base = siteUrl.replace(/\/$/, '')
  return {
    '@type': 'Person',
    name: person.name,
    ...(person.role ? { jobTitle: person.role } : {}),
    ...(person.url ? { url: person.url, sameAs: [person.url] } : {}),
    ...(person.photo ? { image: absoluteUrl(base, person.photo.src) } : {}),
    worksFor: { '@id': `${base}/#organization` },
  }
}

export function articleLd(
  siteUrl: string,
  post: {
    title: string
    excerpt: string
    publishedAt: string
    updatedAt?: string
    slug: string
    author?: PostAuthor
    category?: { name: string }
  },
  image?: Image,
): Thing {
  const base = siteUrl.replace(/\/$/, '')
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    mainEntityOfPage: `${base}/blog/${post.slug}`,
    author: post.author ? personLd(base, post.author) : { '@id': `${base}/#organization` },
    publisher: { '@id': `${base}/#organization` },
    ...(post.category ? { articleSection: post.category.name } : {}),
    ...(image ? { image: absoluteUrl(base, image.src) } : {}),
  }
}

/** A case study as an Article about the client's project, published by the business. */
export function caseStudyLd(
  siteUrl: string,
  cs: { title: string; summary: string; client: string; publishedAt: string; updatedAt?: string; slug: string },
  image?: Image,
): Thing {
  const base = siteUrl.replace(/\/$/, '')
  return {
    '@type': 'Article',
    headline: cs.title,
    description: cs.summary,
    about: cs.client,
    datePublished: cs.publishedAt,
    dateModified: cs.updatedAt ?? cs.publishedAt,
    mainEntityOfPage: `${base}/work/${cs.slug}`,
    author: { '@id': `${base}/#organization` },
    publisher: { '@id': `${base}/#organization` },
    ...(image ? { image: absoluteUrl(base, image.src) } : {}),
  }
}

/** A service the business offers, provided by the organisation (see organizationLd). */
export function serviceLd(
  siteUrl: string,
  service: { slug: string; title: string; summary: string; category?: string },
  image?: Image,
): Thing {
  const base = siteUrl.replace(/\/$/, '')
  const url = `${base}/services/${service.slug}`
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.title,
    description: service.summary,
    url,
    serviceType: service.category ?? service.title,
    provider: { '@id': `${base}/#organization` },
    ...(image ? { image: absoluteUrl(base, image.src) } : {}),
  }
}

/**
 * A product the business makes: web software, published by the organisation. No price or rating
 * is claimed, so Google shows it as a normal result, not a rich one.
 */
export function productLd(
  siteUrl: string,
  product: {
    slug: string
    title: string
    summary: string
    category?: string
    link?: { to: string }
    screenshot?: Image
  },
  image?: Image,
): Thing {
  const base = siteUrl.replace(/\/$/, '')
  const url = `${base}/products/${product.slug}`
  const outside = product.link?.to && /^https?:\/\//.test(product.link.to) ? product.link.to : undefined
  return {
    '@type': 'SoftwareApplication',
    '@id': `${url}#product`,
    name: product.title,
    description: product.summary,
    url,
    applicationCategory: 'BusinessApplication',
    ...(product.category ? { applicationSubCategory: product.category } : {}),
    operatingSystem: 'Web browser',
    publisher: { '@id': `${base}/#organization` },
    ...(outside ? { sameAs: outside } : {}),
    ...(image ? { image: absoluteUrl(base, image.src) } : {}),
    ...(product.screenshot ? { screenshot: absoluteUrl(base, product.screenshot.src) } : {}),
  }
}

/** One <script type="application/ld+json">. `<` is escaped so content can never close the script tag. */
export function jsonLdScript(things: (Thing | null)[]): string {
  const graph = things.filter(Boolean)
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}
