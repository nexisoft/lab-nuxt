<script setup lang="ts">
const { data: posts } = await useFetch('/api/posts', { key: 'posts', default: () => [] })

const route = useRoute()
const { siteUrl } = useSite()
usePageSeo({
  title: 'Blog',
  description: 'Notes on Nuxt, full-stack builds, and shipping software.',
  jsonLd: [breadcrumbLd(siteUrl.value, route.path, 'Blog')],
})
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-16">
    <h1 class="text-3xl font-bold tracking-tight text-fg">Blog</h1>
    <p class="mt-2 text-muted">Short notes and practical guides.</p>

    <div class="mt-8 space-y-6">
      <article v-for="post in posts" :key="post.slug" class="border-b border-border pb-6">
        <p class="text-xs text-muted">{{ formatPostDate(post.publishedAt) }}</p>
        <h2 class="mt-1 text-xl font-semibold text-fg">
          <NuxtLink :to="`/blog/${post.slug}`" class="hover:underline">
            {{ post.title }}
          </NuxtLink>
        </h2>
        <p class="mt-2 text-sm text-muted">
          {{ post.excerpt }}
        </p>
      </article>
    </div>
  </section>
</template>
