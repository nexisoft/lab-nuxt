// app/composables/usePageSeo.ts
// Every meta tag a page needs, from one call: title, description, canonical URL, robots,
// Open Graph / X cards with a share image, and the page's JSON-LD.
// Share image order: the page's own → a generated card with the title (posts, case studies,
// services: server/routes/og) → its first hero/banner image → the site default → none.
import type { Image, PageSeo } from '#shared/types/site'
import type { ShareKind } from '#shared/utils/shareCard'

export interface PageSeoInput {
  title: string
  description?: string
  seo?: PageSeo
  /** Draw a share image with the title when the page has no share image of its own. */
  share?: { kind: ShareKind; slug: string; eyebrow: string }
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
  // The same card the image route draws, so its ?v= matches and the image may be cached for a year.
  const generated = computed<Image | undefined>(() => {
    const share = data.value.share
    if (!share) return undefined
    const card = shareCard({
      brand: siteName.value,
      siteUrl: siteUrl.value,
      theme: site.value.theme,
      title: data.value.title,
      eyebrow: share.eyebrow,
    })
    return { src: shareImagePath(share.kind, share.slug, card), alt: data.value.title }
  })
  const image = computed(() =>
    pickShareImage(
      data.value.seo?.image,
      generated.value,
      data.value.fallbackImage,
      site.value.settings.seo?.shareImage,
    ),
  )
  // Size is known only for the generated card (uploads list the original's size, not the copy used).
  const isGenerated = computed(() => Boolean(image.value && image.value === generated.value))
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
    ogImageWidth: () => (isGenerated.value ? SHARE_IMAGE_SIZE.width : undefined),
    ogImageHeight: () => (isGenerated.value ? SHARE_IMAGE_SIZE.height : undefined),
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
