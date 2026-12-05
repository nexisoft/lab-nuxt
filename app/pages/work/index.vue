<!-- app/pages/work/index.vue -->
<!-- All case studies, with filters by industry and service. The filters live in the address
     (?industry=…&service=…) so a filtered list can be shared; the canonical link ignores them. -->
<script setup lang="ts">
import { caseStudyFilters, filterCaseStudies } from '#shared/utils/caseStudies'

const { data: list } = await useFetch('/api/work', { key: 'work', default: () => [] })

const route = useRoute()
const industry = computed(() => (typeof route.query.industry === 'string' ? route.query.industry : ''))
const service = computed(() => (typeof route.query.service === 'string' ? route.query.service : ''))
const filters = computed(() => caseStudyFilters(list.value))
const shown = computed(() => filterCaseStudies(list.value, { industry: industry.value, service: service.value }))

/** The address for one filter choice. Links, not buttons: they work before the page's scripts load. */
const filterTo = (key: 'industry' | 'service', value: string) => ({
  query: { ...route.query, [key]: value || undefined },
})

const { siteUrl } = useSite()
usePageSeo({
  title: 'Work',
  description: 'Case studies: what we built, for whom, and how it works.',
  jsonLd: [breadcrumbLd(siteUrl.value, '/work', 'Work')],
})
</script>

<template>
  <section class="container-site py-16 sm:py-20">
    <BlockHeading as="h1" eyebrow="Work" heading="Case studies" text="What we built, for whom, and how it works." />

    <div v-if="list.length > 1" class="mt-10 space-y-3" aria-label="Filter case studies">
      <div v-if="filters.industries.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Industry">
        <NuxtLink
          v-for="option in ['', ...filters.industries]"
          :key="option || 'all'"
          :to="filterTo('industry', option)"
          replace
          class="inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors"
          :class="option === industry ? 'border-fg bg-fg text-bg' : 'border-border text-muted hover:text-fg'"
          :aria-current="option === industry ? 'true' : undefined"
        >
          {{ option || 'All industries' }}
        </NuxtLink>
      </div>
      <div v-if="filters.services.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Service">
        <NuxtLink
          v-for="option in ['', ...filters.services]"
          :key="option || 'all'"
          :to="filterTo('service', option)"
          replace
          class="inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors"
          :class="option === service ? 'border-fg bg-fg text-bg' : 'border-border text-muted hover:text-fg'"
          :aria-current="option === service ? 'true' : undefined"
        >
          {{ option || 'All services' }}
        </NuxtLink>
      </div>
    </div>

    <p class="mt-6 text-sm text-muted" aria-live="polite">
      {{ shown.length }} {{ shown.length === 1 ? 'case study' : 'case studies' }}
    </p>

    <div v-if="shown.length" class="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      <WorkCard v-for="cs in shown" :key="cs.slug" :case-study="cs" as="h2" />
    </div>
    <p v-else class="mt-6 text-muted">
      Nothing matches both filters.
      <NuxtLink to="/work" replace class="font-medium text-primary underline">Show all</NuxtLink>
    </p>
  </section>
</template>
