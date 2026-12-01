<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug || '')

const { data: post, error } = await useFetch(`/api/posts/${slug}`, { key: `post:${slug}` })

if (error.value || !post.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Post not found',
    data: { path: route.path },
    fatal: true,
  })
}

const { siteUrl } = useSite()
usePageSeo(() => {
  const p = post.value!
  return {
    title: p.title,
    description: p.excerpt,
    seo: p.seo,
    fallbackImage: p.cover,
    type: 'article',
    publishedTime: p.publishedAt,
    modifiedTime: p.updatedAt,
    jsonLd: [
      articleLd(siteUrl.value, p, pickShareImage(p.seo?.image, p.cover)),
      breadcrumbLd(siteUrl.value, route.path, p.title),
    ],
  }
})
</script>

<template>
  <article v-if="post" class="mx-auto max-w-3xl px-4 py-16">
    <NuxtLink to="/blog" class="text-sm font-medium text-primary hover:underline"> ← Back to Blog </NuxtLink>

    <p class="mt-6 text-xs text-muted">{{ formatPostDate(post.publishedAt) }}</p>
    <h1 class="mt-2 text-3xl font-bold tracking-tight text-fg">
      {{ post.title }}
    </h1>

    <img v-if="post.cover" :src="post.cover.src" :alt="post.cover.alt" class="mt-8 w-full rounded-card" />

    <!-- HTML from the CMS editor (trusted editors only). -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div class="prose-site mt-8" v-html="post.html" />
  </article>
</template>
