<script setup lang="ts">
interface Post {
  id: number
  slug: string
  title: string
  excerpt: string
  body: string
  date_created: string
}

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))

const { data: post, pending, error } = await useAsyncData<Post | null>(
  () => `blog-post-${slug.value}`,
  async () => {
    const res = await $fetch<{ data: Post[] }>('http://localhost:8055/items/posts', {
      query: {
        fields: 'id,slug,title,excerpt,body,date_created',
        'filter[slug][_eq]': slug.value,
        'filter[archived][_eq]': false,
        limit: 1,
      },
    })
    return res?.data?.[0] ?? null
  },
  {
    server: false,
    watch: [slug],
  }
)

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function formatInline(raw: string) {
  const safe = escapeHtml(raw)
  return safe
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="my-6 max-w-full rounded-lg" />')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
}

const renderedBody = computed(() => {
  const body = post.value?.body || ''
  return body
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.startsWith('![')) {
        return formatInline(block)
      }
      return `<p>${formatInline(block)}</p>`
    })
    .join('\n')
})

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

useSeoMeta({
  title: () => post.value?.title || 'Post',
  description: () => post.value?.excerpt || '',
})
</script>

<template>
  <article class="mx-auto max-w-3xl px-4 py-16">
    <NuxtLink
      to="/blog"
      class="text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
    >
      ← Back to Blog
    </NuxtLink>

    <div v-if="pending" class="mt-8 text-sm text-slate-500 dark:text-slate-400">
      Loading post...
    </div>

    <div v-else-if="error" class="mt-8 text-sm text-red-600 dark:text-red-400">
      Failed to load post: {{ error.message }}
    </div>

    <div v-else-if="!post" class="mt-8 text-sm text-red-600 dark:text-red-400">
      Post not found.
    </div>

    <template v-else>
      <p class="mt-6 text-xs text-slate-500 dark:text-slate-400">
        {{ formatDate(post.date_created) }}
      </p>
      <h1 class="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        {{ post.title }}
      </h1>

      <div
        class="mt-8 space-y-4 text-slate-700 dark:text-slate-200"
        v-html="renderedBody"
      />
    </template>
  </article>
</template>