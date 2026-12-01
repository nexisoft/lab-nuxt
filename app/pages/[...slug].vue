<!-- app/pages/[...slug].vue -->
<!-- Every CMS page renders here: fetch the page by slug, then render its blocks in order. -->
<script setup lang="ts">
import type { HeroBlock, Page } from '#shared/types/site'

const route = useRoute()
const { site, siteName, siteUrl } = useSite()

const slug = computed(() => {
  const parts = route.params.slug
  const path = Array.isArray(parts) ? parts.filter(Boolean).join('/') : parts
  return path || 'home'
})

const { data: page, error } = await useFetch<Page>(() => `/api/pages/${slug.value}`, {
  key: () => `page:${slug.value}`,
})

if (error.value || !page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', data: { path: route.path }, fatal: true })
}

// While a campaign is live, its hero copy replaces the home page's first hero.
const blocks = computed(() => {
  const list = page.value?.blocks ?? []
  const hero = site.value.campaign?.hero
  if (slug.value !== 'home' || !hero || list[0]?.type !== 'hero') return list
  const [first, ...rest] = list as [HeroBlock, ...Page['blocks']]
  return [{ ...first, ...Object.fromEntries(Object.entries(hero).filter(([, v]) => v)) }, ...rest]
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
