<!-- app/error.vue -->
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const route = useRoute()
const { siteName } = useSite()
const year = new Date().getFullYear()

const statusCode = computed(() => props.error.statusCode || 500)
const isNotFound = computed(() => statusCode.value === 404)

const heading = computed(() => (isNotFound.value ? 'Page not found' : `Error ${statusCode.value}`))
const description = computed(() =>
  isNotFound.value
    ? "That page isn't here or may have been moved. Jump back home, check our services, or get in touch."
    : props.error.statusMessage || 'An unexpected error occurred while loading this page.',
)

// Nuxt puts the requested path on error.data.path (set by our page API and catch-all route).
const requestedPath = computed(() => (props.error.data as { path?: string } | undefined)?.path || route.fullPath)

// app.vue's titleTemplate adds the brand, so only the chunk goes here.
useSeoMeta({
  title: () => (isNotFound.value ? '404 - Page Not Found' : `${statusCode.value} - Error`),
  description,
  robots: 'noindex',
})

// Links inside the error page must clear Nuxt's error state, or the error screen stays.
const go = (to: string) => clearError({ redirect: to })
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-fg">
    <header class="border-b border-border">
      <div class="container-site flex h-16 items-center justify-between">
        <button type="button" aria-label="Home" @click="go('/')"><SiteBrand /></button>
        <button type="button" class="btn btn-secondary !px-3.5 !py-1.5 text-xs" @click="go('/contact')">
          Contact support
        </button>
      </div>
    </header>

    <main class="flex flex-1 items-center justify-center px-4 py-20">
      <div class="mx-auto max-w-xl text-center">
        <p
          class="inline-flex rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-bold tracking-wider text-primary uppercase"
        >
          {{ statusCode }} error
        </p>
        <h1 class="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">{{ heading }}</h1>
        <p class="mt-4 text-base leading-relaxed text-muted">{{ description }}</p>
        <p
          v-if="isNotFound && requestedPath"
          class="mt-3 truncate rounded-btn bg-surface px-3 py-1.5 font-mono text-xs text-muted"
        >
          {{ requestedPath }}
        </p>
        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button type="button" class="btn btn-primary w-full sm:w-auto" @click="go('/')">Back to home</button>
          <button type="button" class="btn btn-secondary w-full sm:w-auto" @click="go('/services')">
            View services
          </button>
        </div>
      </div>
    </main>

    <footer class="border-t border-border py-6 text-center text-xs text-muted">
      &copy; {{ year }} {{ siteName }}. All rights reserved.
    </footer>
  </div>
</template>
