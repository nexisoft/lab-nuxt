<!-- app/pages/blog/category/[slug].vue -->
<!-- The posts in one category. Its own address, title and description, so Google can list it. -->
<script setup lang="ts">
import { postsInCategory, usedCategories } from '#shared/utils/blog'

const route = useRoute()
const slug = String(route.params.slug || '')

const [{ data: posts }, { data: categories }] = await Promise.all([
  useFetch('/api/posts', { key: 'posts', default: () => [] }),
  useFetch('/api/categories', { key: 'categories', default: () => [] }),
])
const category = computed(() => categories.value.find((c) => c.slug === slug))
const list = computed(() => postsInCategory(posts.value, slug))

if (!category.value || !list.value.length) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found', data: { path: route.path }, fatal: true })
}

const { siteName, siteUrl } = useSite()
usePageSeo(() => ({
  title: category.value!.name,
  description: category.value!.description ?? `${category.value!.name} posts from ${siteName.value}.`,
  jsonLd: [
    breadcrumbItemsLd(siteUrl.value, [
      { name: 'Blog', path: '/blog' },
      { name: category.value!.name, path: route.path },
    ]),
  ],
}))
</script>

<template>
  <section v-if="category" class="container-site py-12 sm:py-16">
    <PageBreadcrumb :items="[{ label: 'Blog', to: '/blog' }, { label: category.name }]" />
    <h1 class="mt-8 font-heading text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{{ category.name }}</h1>
    <p v-if="category.description" class="mt-4 max-w-2xl text-lg text-muted">{{ category.description }}</p>
    <BlogCategories :categories="usedCategories(categories, posts)" :current="slug" class="mt-8" />
    <div class="mt-10 divide-y divide-border border-y border-border">
      <PostRow v-for="post in list" :key="post.slug" :post="post" />
    </div>
  </section>
</template>
