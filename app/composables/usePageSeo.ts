// app/composables/usePageSeo.ts
// Every meta tag a page needs, from one call: title, description, canonical URL, robots,
// Open Graph / X cards with a share image, and the page's JSON-LD.
// Share image order: the page's own → its first hero/banner image → the site default → none.
import type { Image, PageSeo } from '#shared/types/site'

export interface PageSeoInput {
  title: string
  description?: string
  seo?: PageSeo
  /** Usually the page's first hero image. */
  fallbackImage?: Image
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  /** Extra JSON-LD for this page (breadcrumbs, FAQ, article). */
  jsonLd?: (Record<string, unknown> | null)[]
}

export function usePageSeo(input: MaybeRefOrGetter<PageSeoInput>) {
  const route = useRoute()
  const { site, siteName, siteUrl } = useSite()
  const data = computed(() => toValue(input))

  const title = computed(() => data.value.seo?.title || data.value.title)
  const description = computed(
    () => data.value.seo?.description || data.value.description || site.value.settings.brand.description,
  )
  const url = computed(() => `${siteUrl.value}${route.path === '/' ? '/' : route.path.replace(/\/$/, '')}`)
  const image = computed(() =>
    pickShareImage(data.value.seo?.image, data.value.fallbackImage, site.value.settings.seo?.shareImage),
  )
  const imageUrl = computed(() => (image.value ? absoluteUrl(siteUrl.value, image.value.src) : undefined))

  useSeoMeta({
    title,
    description,
    ogTitle: () => `${title.value} | ${siteName.value}`,
    ogDescription: description,
    ogUrl: url,
    ogType: () => data.value.type ?? 'website',
    ogSiteName: siteName,
    ogLocale: 'en_KE',
    ogImage: imageUrl,
    ogImageAlt: () => image.value?.alt,
    twitterCard: () => (imageUrl.value ? 'summary_large_image' : 'summary'),
    articlePublishedTime: () => data.value.publishedTime,
    articleModifiedTime: () => data.value.modifiedTime,
    robots: () => (data.value.seo?.noindex ? 'noindex, nofollow' : undefined),
  })

  useHead({
    link: [{ key: 'canonical', rel: 'canonical', href: url }],
    script: computed(() =>
      data.value.jsonLd?.some(Boolean)
        ? [{ key: 'ld-page', type: 'application/ld+json', innerHTML: jsonLdScript(data.value.jsonLd) }]
        : [],
    ),
  })
}
