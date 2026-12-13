// shared/utils/products.ts
// Product lists and the preview: sort order, list fields (with the screen picture), outside links
// and the screens worth drawing. Pure (unit-tested).
import type { Product, ProductPreview, ProductSummary } from '../types/site'

/** By sort order (products without one go last), then by name. */
export function sortProducts<T extends Pick<ProductSummary, 'title' | 'sortOrder'>>(list: T[]): T[] {
  const order = (p: T) => p.sortOrder ?? Number.POSITIVE_INFINITY
  return [...list].sort((a, b) => order(a) - order(b) || a.title.localeCompare(b.title))
}

/**
 * Screens that have something to show (a tab name and at least one figure or row), up to 5.
 * Returns undefined when none are left, so a half-filled preview in the CMS draws nothing.
 */
export function cleanPreview(preview?: ProductPreview): ProductPreview | undefined {
  const screens = (preview?.screens ?? [])
    .filter((s) => s.tab?.trim() && (s.figures.length || s.rows.length))
    .slice(0, 5)
  if (!screens.length) return undefined
  return { ...(preview?.tabsLabel ? { tabsLabel: preview.tabsLabel } : {}), screens }
}

/** The list fields of a full product (drops the long sections). */
export function toProductSummary(p: Product): ProductSummary {
  const { slug, title, tagline, summary, facts } = p
  return {
    slug,
    title,
    tagline,
    summary,
    facts,
    ...(p.category ? { category: p.category } : {}),
    ...(p.sortOrder !== undefined ? { sortOrder: p.sortOrder } : {}),
    ...(p.logo ? { logo: p.logo } : {}),
    ...(p.link ? { link: p.link } : {}),
    ...(p.screenshot ? { screenshot: p.screenshot } : {}),
    ...(p.preview ? { preview: p.preview } : {}),
    ...(p.updatedAt ? { updatedAt: p.updatedAt } : {}),
    ...(p.seo ? { seo: p.seo } : {}),
  }
}

/** True for web addresses that leave the site. They open in a new tab. */
export const isOutsideLink = (to: string) => /^(https?:)?\/\//i.test(to)

/** The other products, for "More products" under a product page. */
export function otherProducts<T extends Pick<ProductSummary, 'slug' | 'title' | 'sortOrder'>>(
  list: T[],
  slug: string,
): T[] {
  return sortProducts(list.filter((p) => p.slug !== slug))
}
