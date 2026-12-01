<!-- app/components/site/SiteHeader.vue -->
<script setup lang="ts">
// Two layouts chosen in the CMS: "simple" (logo left, menu right) and "centered" (logo above menu).
const route = useRoute()
const { site, nav, cta } = useSite()
const variant = computed(() => site.value.header)
const mobileOpen = ref(false)

watch(
  () => route.fullPath,
  () => (mobileOpen.value = false),
)

function isActive(path: string): boolean {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
    <!-- Simple: logo | menu | actions -->
    <div v-if="variant === 'simple'" class="container-site flex h-16 items-center justify-between gap-4">
      <NuxtLink to="/" aria-label="Home"><SiteBrand /></NuxtLink>
      <nav class="hidden items-center gap-1 md:flex" aria-label="Main navigation">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="rounded-btn px-3.5 py-2 text-sm font-medium transition-colors"
          :class="isActive(item.to) ? 'bg-primary/10 text-primary' : 'text-muted hover:bg-surface hover:text-fg'"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <div class="flex items-center gap-2">
        <SiteThemeToggle />
        <NuxtLink :to="cta.to" class="btn btn-primary hidden !px-4 !py-2 sm:inline-flex">{{ cta.label }}</NuxtLink>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-border text-muted md:hidden"
          :aria-expanded="mobileOpen"
          aria-label="Toggle navigation menu"
          @click="mobileOpen = !mobileOpen"
        >
          <svg
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path v-if="!mobileOpen" stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Centered: actions | logo | actions, menu underneath -->
    <div v-else class="container-site">
      <div class="flex h-16 items-center justify-between">
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-btn border border-border text-muted md:invisible"
          :aria-expanded="mobileOpen"
          aria-label="Toggle navigation menu"
          @click="mobileOpen = !mobileOpen"
        >
          <svg
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path v-if="!mobileOpen" stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <NuxtLink to="/" aria-label="Home"><SiteBrand /></NuxtLink>
        <SiteThemeToggle />
      </div>
      <nav class="hidden items-center justify-center gap-8 pb-3 md:flex" aria-label="Main navigation">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="border-b-2 pb-1 text-sm font-medium transition-colors"
          :class="isActive(item.to) ? 'border-primary text-fg' : 'border-transparent text-muted hover:text-fg'"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink :to="cta.to" class="text-sm font-semibold text-primary">{{ cta.label }} &rarr;</NuxtLink>
      </nav>
    </div>

    <!-- Mobile drawer (both variants) -->
    <div v-show="mobileOpen" class="border-t border-border bg-bg px-4 pt-3 pb-5 md:hidden">
      <nav class="flex flex-col gap-1" aria-label="Mobile navigation">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="rounded-btn px-3 py-2.5 text-base font-medium"
          :class="isActive(item.to) ? 'bg-primary/10 text-primary' : 'text-fg hover:bg-surface'"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink :to="cta.to" class="btn btn-primary mt-2 w-full">{{ cta.label }}</NuxtLink>
      </nav>
    </div>
  </header>
</template>
