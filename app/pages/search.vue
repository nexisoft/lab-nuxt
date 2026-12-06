<!-- app/pages/search.vue -->
<!-- /search?q=… : the same search as the quick search window, as a page. The search button links
     here, so search works before scripts load or without them, and a search can be shared. -->
<script setup lang="ts">
import type { SearchEntry } from '#shared/utils/search'

const route = useRoute()
const { cta } = useSite()
const { data: index } = await useFetch<SearchEntry[]>('/api/search', { key: 'search-index', default: () => [] })

const q = computed(() => String(route.query.q ?? '').slice(0, 100))
const draft = ref(q.value)
watch(q, (value) => (draft.value = value))
const groups = computed(() => groupResults(searchEntries(index.value, q.value, 50)))
const count = computed(() => groups.value.reduce((n, g) => n + g.items.length, 0))

function submit() {
  navigateTo({ path: '/search', query: draft.value.trim() ? { q: draft.value.trim() } : {} })
}

usePageSeo(() => ({ title: q.value ? `Search: ${q.value}` : 'Search', seo: { noindex: true } }))
</script>

<template>
  <section class="container-site py-12 sm:py-16">
    <h1 class="font-heading text-4xl font-semibold tracking-tight text-fg sm:text-5xl">Search</h1>
    <form action="/search" method="get" role="search" class="mt-8 flex max-w-2xl gap-2" @submit.prevent="submit">
      <label for="search-page-q" class="sr-only">Search this site</label>
      <input
        id="search-page-q"
        v-model="draft"
        type="search"
        name="q"
        placeholder="A service, a client, a topic"
        class="min-w-0 flex-1 rounded-btn border border-border bg-bg px-4 py-3 text-fg placeholder:text-muted focus:border-primary focus:outline-none"
      />
      <button type="submit" class="btn btn-primary">Search</button>
    </form>

    <template v-if="q">
      <p class="mt-8 text-sm text-muted" aria-live="polite">
        {{ count ? `${count} result${count === 1 ? '' : 's'} for “${q}”` : `Nothing matches “${q}”.` }}
        <template v-if="!count">
          Try a shorter word, or
          <NuxtLink :to="cta.to" class="text-primary underline underline-offset-2">ask us directly</NuxtLink>.
        </template>
      </p>
      <div v-for="group in groups" :key="group.kind" class="mt-10 max-w-3xl">
        <h2 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ group.label }}</h2>
        <ul class="mt-3 divide-y divide-border border-y border-border">
          <li v-for="entry in group.items" :key="entry.to">
            <NuxtLink :to="entry.to" class="group block py-4">
              <span class="block font-heading text-lg font-semibold text-fg group-hover:text-primary">
                {{ entry.title }}
              </span>
              <span v-if="entry.text" class="mt-1 block text-muted">{{ entry.text }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>
