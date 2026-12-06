<!-- app/pages/blog/index.vue -->
<!-- All posts, newest first, with a link per category. -->
<script setup lang="ts">
import { listOf, usedCategories } from '#shared/utils/blog'

const [{ data: posts }, { data: categories }] = await Promise.all([
  useFetch('/api/posts', { key: 'posts', default: () => [] }),
  useFetch('/api/categories', { key: 'categories', default: () => [] }),
])
const shown = computed(() => usedCategories(categories.value, posts.value))
const topics = computed(() => listOf(shown.value.map((c) => c.name)))

const route = useRoute()
const { siteName, siteUrl } = useSite()
usePageSeo(() => ({
  title: 'Blog',
  description: topics.value
    ? `Posts from ${siteName.value} on ${topics.value}.`
    : `Posts from ${siteName.value}.`,
  jsonLd: [breadcrumbLd(siteUrl.value, route.path, 'Blog')],
}))
</script>

<template>
  <section class="container-site py-12 sm:py-16">
    <PageBreadcrumb :items="[{ label: 'Blog' }]" />
    <h1 class="mt-8 font-heading text-4xl font-semibold tracking-tight text-fg sm:text-5xl">Blog</h1>
    <p v-if="topics" class="mt-4 max-w-2xl text-lg text-muted">Posts on {{ topics }}.</p>
    <BlogCategories :categories="shown" class="mt-8" />
    <div class="mt-10 divide-y divide-border border-y border-border">
      <PostRow v-for="post in posts" :key="post.slug" :post="post" />
    </div>
    <p v-if="!posts.length" class="mt-10 text-muted">No posts yet.</p>
  </section>
</template>
