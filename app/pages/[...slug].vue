<!-- app/pages/[...slug].vue -->
<!-- Every CMS page renders here: fetch the page by slug, then render its blocks in order. -->
<script setup lang="ts">
import type { Page } from '#shared/types/site'

const route = useRoute()
const { site, siteName, siteUrl } = useSite()

const slug = computed(() => {
  const parts = route.params.slug
  const path = Array.isArray(parts) ? parts.filter(Boolean).join('/') : parts
  return path || 'home'
})

// Preview params (?at=, signed links ...) let editors see dated content, such as a future slide.
const previewQuery = computed(() => pickPreviewQuery(route.query))

const { data: page, error } = await useFetch<Page>(() => `/api/pages/${slug.value}`, {
  key: () => `page:${slug.value}:${previewQuery.value.at ?? ''}`,
  query: previewQuery,
})

if (error.value || !page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', data: { path: route.path }, fatal: true })
}

// While a campaign is live, its hero copy takes over the home page's first hero:
// a slider gets an extra first slide (reusing slide 1's image), other heroes get new copy.
const blocks = computed(() => {
  const list = page.value?.blocks ?? []
  const hero = site.value.campaign?.hero
  const first = list[0]
  if (slug.value !== 'home' || !hero || first?.type !== 'hero') return list
  // `cta` is the campaign's button: a slide button on sliders, the main button on other heroes.
  const { cta, ...copy } = Object.fromEntries(Object.entries(hero).filter(([, v]) => v)) as typeof hero
  const rest = list.slice(1)

  if (first.variant === 'slider' && first.slides?.length) {
    const base = first.slides[0]!
    const campaignSlide = {
      id: `campaign-${site.value.campaign!.id}`,
      image: copy.image ?? base.image,
      cta: cta ?? base.cta,
      heading: copy.heading ?? base.heading,
      eyebrow: copy.eyebrow ?? site.value.campaign!.name,
      text: copy.text ?? base.text,
    }
    return [{ ...first, slides: [campaignSlide, ...first.slides] }, ...rest]
  }
  return [{ ...first, ...copy, ...(cta ? { primaryCta: cta } : {}) }, ...rest]
})

// A banner or slider at the top lets a "transparent" navbar sit on top of the image.
const heroOverlay = useState('hero-overlay', () => false)
watchEffect(() => {
  const first = blocks.value[0]
  heroOverlay.value = first?.type === 'hero' && (first.variant === 'banner' || first.variant === 'slider')
})

const title = computed(() => page.value?.seo?.title || page.value?.title)
const description = computed(() => page.value?.seo?.description || site.value.settings.brand.description)

useSeoMeta({
  title,
  description,
  ogTitle: () => `${title.value} | ${siteName.value}`,
  ogDescription: description,
  ogUrl: () => `${siteUrl.value}${route.path}`,
  robots: () => (page.value?.seo?.noindex ? 'noindex, nofollow' : undefined),
})
useHead({ link: [{ rel: 'canonical', href: () => `${siteUrl.value}${route.path === '/' ? '' : route.path}` }] })
</script>

<template>
  <BlockRenderer v-if="page" :blocks="blocks" />
</template>
