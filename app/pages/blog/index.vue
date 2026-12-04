<script setup lang="ts">
interface Post {
  id: number
  slug: string
  title: string
  excerpt: string
  date_created: string
}

const { data: posts, pending, error } = await useAsyncData<Post[]>(
  'blog-posts',
  async () => {
    const res = await $fetch<{ data: Post[] }>('http://localhost:8055/items/posts', {
      query: {
        fields: 'id,slug,title,excerpt,date_created',
        'filter[archived][_eq]': false,
        sort: '-date_created',
      },
    })
    return res?.data ?? []
  },
  { server: false }
)

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

useSeoMeta({
  title: 'Blog',
  description: 'Notes on Nuxt, full-stack builds, and shipping software.',
})
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-16">
    <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
      Blog
    </h1>
    <p class="mt-2 text-slate-600 dark:text-slate-300">
      Short notes and practical guides.
    </p>

    <div v-if="pending" class="mt-8 text-sm text-slate-500 dark:text-slate-400">
      Loading posts...
    </div>

    <div v-else-if="error" class="mt-8 text-sm text-red-600 dark:text-red-400">
      Could not load posts from Directus: {{ error.message }}
    </div>

    <div v-else class="mt-8 space-y-6">
      <article
        v-for="post in posts"
        :key="post.slug"
        class="border-b border-slate-200 pb-6 dark:border-slate-800"
      >
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ formatDate(post.date_created) }}
        </p>
        <h2 class="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
          <NuxtLink :to="`/blog/${post.slug}`" class="hover:underline">
            {{ post.title }}
          </NuxtLink>
        </h2>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {{ post.excerpt }}
        </p>
      </article>
    </div>
  </section>
</template>