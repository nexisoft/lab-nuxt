<!-- app/pages/services.vue -->
<script setup lang="ts">
interface CmsServiceRow {
  id?: number
  slug?: string
  title: string
  summary: string
  tag?: string
  starting_from?: string
  deliverables?: string[] | string | null
}

interface ServiceItem {
  slug: string
  title: string
  summary: string
  startingFrom: string
  deliverables: string[]
}

const { siteName } = useSite()
const { fetchItems } = useCms()

const fallbackServices: ServiceItem[] = [
  {
    slug: 'marketing-websites',
    title: 'Marketing Websites & Landing Pages',
    summary: 'High-speed, SEO-ready websites tailored to explain your offer and convert visitors into leads.',
    startingFrom: 'KSh 65,000',
    deliverables: ['Responsive UI', 'SEO Metadata', 'Fast SSR/Static Delivery'],
  },
  {
    slug: 'web-applications',
    title: 'Custom Web Applications & SaaS',
    summary: 'Interactive dashboards, client portals, and operational tools built for everyday reliability.',
    startingFrom: 'KSh 150,000',
    deliverables: ['Role-Based Flows', 'State Management', 'CSV / Data Workflows'],
  },
  {
    slug: 'apis-and-integrations',
    title: 'APIs, Databases & Integrations',
    summary: 'Clean backend services, relational schemas, and third-party payment or messaging integrations.',
    startingFrom: 'KSh 85,000',
    deliverables: ['REST / Server Endpoints', 'Database Design', 'Webhook Handling'],
  },
]

function normalizeDeliverables(raw?: string[] | string | null): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

function toServiceSlug(title: string, slug?: string, id?: number): string {
  if (slug?.trim()) return slug.trim()
  const generated = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return generated || String(id || 'service')
}

const { data: cmsServices, pending, error } = await useAsyncData<ServiceItem[]>(
  'cms-services-list',
  async () => {
    const rows = await fetchItems<CmsServiceRow>('services', {
      fields: 'id,slug,title,summary,starting_from,deliverables',
      'filter[archived][_eq]': false,
      sort: 'sort',
    })

    if (!rows.length) return fallbackServices

    return rows.map((row, idx) => {
      const fallback = fallbackServices[idx]
      const parsedDeliverables = normalizeDeliverables(row.deliverables)

      return {
        slug: toServiceSlug(row.title, row.slug, row.id),
        title: row.title,
        summary: row.summary,
        startingFrom: row.starting_from?.trim() || fallback?.startingFrom || 'Custom Quote',
        deliverables: parsedDeliverables.length ? parsedDeliverables : fallback?.deliverables || [],
      }
    })
  },
  { server: false }
)

const services = computed(() => cmsServices.value || fallbackServices)

useSeoMeta({
  title: 'Services',
  description: () =>
    `Explore web engineering, UI/UX design, backend APIs, and technical consulting from ${siteName.value}.`,
  ogTitle: () => `Services | ${siteName.value}`,
  ogDescription: () =>
    `Explore web engineering, UI/UX design, backend APIs, and technical consulting from ${siteName.value}.`,
})
</script>

<template>
  <div class="py-16 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div class="max-w-2xl">
          <p class="text-sm font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Services
          </p>
          <h1 class="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Solutions tailored to your stage
          </h1>
          <p class="mt-4 text-base text-slate-600 dark:text-slate-400">
            Starter packages and custom builds managed directly through Directus.
          </p>
        </div>
        <NuxtLink
          to="/contact"
          class="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Request a Quote
        </NuxtLink>
      </div>

      <div v-if="pending" class="mt-12 text-sm text-slate-500 dark:text-slate-400">
        Loading services...
      </div>

      <div v-else-if="error" class="mt-12 text-sm text-amber-600 dark:text-amber-400">
        Showing default packages while Directus is unreachable: {{ error.message }}
      </div>

      <div class="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article
          v-for="service in services"
          :key="service.slug"
          class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-xl font-bold text-slate-900 dark:text-white">
                {{ service.title }}
              </h2>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {{ service.summary }}
            </p>

            <ul
              v-if="service.deliverables.length"
              class="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
            >
              <li v-for="item in service.deliverables" :key="item" class="flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>

          <div class="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <span class="block text-xs text-slate-500 dark:text-slate-400">Starting from</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ service.startingFrom }}</span>
            </div>
            <NuxtLink
              :to="`/contact?service=${service.slug}`"
              class="rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-900 transition hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-white dark:hover:bg-indigo-600"
            >
              Get Started
            </NuxtLink>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>