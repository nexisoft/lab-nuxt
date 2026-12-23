<!-- app/pages/[...slug].vue -->
<!-- Every CMS page renders here: fetch the page by slug, then render its blocks in order. -->
<script setup lang="ts">
import type { Page } from '#shared/types/site'

const route = useRoute()
const { site, siteUrl } = useSite()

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

// Old address (renamed page): follow the redirect instead of showing a 404.
const redirect = (error.value?.data as { redirect?: { to: string; permanent: boolean } } | undefined)?.redirect
if (redirect) {
  await navigateTo(redirect.to, {
    redirectCode: redirect.permanent ? 301 : 302,
    external: /^https?:\/\//.test(redirect.to),
  })
} else if (error.value || !page.value) {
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
      // A campaign picture without a phone version is used on phones too.
      imageMobile: copy.imageMobile ?? (copy.image ? undefined : base.imageMobile),
      label: base.label ? site.value.campaign!.name : undefined,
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

usePageSeo(() => {
  const p = page.value
  if (!p) return { title: '' } // redirecting
  return {
    title: p.title,
    seo: p.seo,
    fallbackImage: firstBlockImage(blocks.value),
    jsonLd: [breadcrumbLd(siteUrl.value, route.path, p.title), faqLd(blocks.value.filter((b) => b.type === 'faq'))],
  }
})
</script>

<template>
  <BlockRenderer v-if="page" :blocks="blocks" />
</template>
