<!-- app/pages/services/[slug].vue -->
<!-- One service: breadcrumb and header, what we do, what is included, how it works, related work,
     questions and answers, a contact prompt, then the other services in the same group.
     Sections with nothing in them are left out. -->
<script setup lang="ts">
import { enquiryLink, serviceWork, siblingServices } from '#shared/utils/services'

const route = useRoute()
const slug = String(route.params.slug || '')

const [{ data: service, error }, { data: all }, { data: work }] = await Promise.all([
  useFetch(`/api/services/${slug}`, { key: `service:${slug}` }),
  useFetch('/api/services', { key: 'services', default: () => [] }),
  useFetch('/api/work', { key: 'work', default: () => [] }),
])

if (error.value || !service.value) {
  throw createError({ statusCode: 404, statusMessage: 'Service not found', data: { path: route.path }, fatal: true })
}

const { siteUrl, cta } = useSite()
const related = computed(() => (service.value ? serviceWork(work.value, service.value) : []))
const siblings = computed(() => (service.value ? siblingServices(all.value, service.value) : []))
const enquire = computed(() => enquiryLink(cta.value.to, slug))

usePageSeo(() => {
  const s = service.value!
  return {
    title: s.title,
    description: s.summary,
    seo: s.seo,
    fallbackImage: s.cover,
    jsonLd: [
      serviceLd(siteUrl.value, s, pickShareImage(s.seo?.image, s.cover)),
      breadcrumbLd(siteUrl.value, route.path, s.title),
      faqLd([{ items: s.faqs }]),
    ],
  }
})
</script>

<template>
  <article v-if="service">
    <!-- Header -->
    <header class="container-site pt-10 sm:pt-14">
      <PageBreadcrumb :items="[{ label: 'Services', to: '/services' }, { label: service.title }]" />
      <div class="mt-8 max-w-3xl">
        <p v-if="service.category" class="eyebrow">{{ service.category }}</p>
        <h1 class="mt-3 font-heading text-4xl leading-tight font-semibold tracking-tight text-fg sm:text-5xl">
          {{ service.title }}
        </h1>
        <p class="mt-5 text-lg text-muted">{{ service.summary }}</p>
        <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <NuxtLink :to="enquire" class="btn btn-primary">{{ cta.label }}</NuxtLink>
          <p v-if="service.price" class="font-semibold text-fg">{{ service.price }}</p>
        </div>
      </div>
    </header>

    <div v-if="service.cover" class="container-site mt-12">
      <img
        :src="service.cover.src"
        :alt="service.cover.alt"
        class="w-full rounded-card border border-border bg-surface"
        fetchpriority="high"
      />
    </div>

    <div class="container-site mt-16 grid gap-16 sm:mt-20">
      <ContentSection title="What we do" :html="service.bodyHtml" />

      <ContentSection v-if="service.includes.length" title="What’s included">
        <ul class="grid gap-x-8 sm:grid-cols-2">
          <li v-for="item in service.includes" :key="item.title" class="border-t border-border py-4">
            <h3 class="font-semibold text-fg">{{ item.title }}</h3>
            <p v-if="item.text" class="mt-1 text-sm text-muted">{{ item.text }}</p>
          </li>
        </ul>
      </ContentSection>

      <ContentSection v-if="service.steps.length" title="How it works">
        <ContentSteps :steps="service.steps" />
      </ContentSection>

      <section v-if="related.length">
        <h2 class="font-heading text-2xl font-semibold text-fg">Related work</h2>
        <div class="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <WorkCard v-for="r in related" :key="r.slug" :case-study="r" />
        </div>
      </section>

      <ContentSection v-if="service.faqs.length" title="Questions and answers">
        <FaqList :items="service.faqs" class="-mt-5" />
      </ContentSection>
    </div>

    <!-- Next step -->
    <section class="container-site mt-20 mb-20 sm:mt-24">
      <div class="on-primary rounded-card bg-primary px-6 py-10 text-primary-fg sm:px-12">
        <h2 class="font-heading text-2xl font-semibold sm:text-3xl">
          {{ service.ctaHeading || 'Ask about this service' }}
        </h2>
        <p class="mt-2 max-w-xl opacity-90">
          {{ service.ctaText || 'Tell us what you need and we will get back to you with the next steps.' }}
        </p>
        <NuxtLink :to="enquire" class="btn mt-6 bg-primary-fg text-primary hover:opacity-90">{{ cta.label }}</NuxtLink>
      </div>

      <nav v-if="siblings.length" class="mt-16" :aria-label="`More in ${service.category}`">
        <h2 class="font-heading text-2xl font-semibold text-fg">More in {{ service.category }}</h2>
        <ul class="mt-6 divide-y divide-border border-y border-border">
          <li v-for="s in siblings" :key="s.slug">
            <NuxtLink
              :to="`/services/${s.slug}`"
              class="group flex items-baseline justify-between gap-6 py-4 text-fg hover:text-primary"
            >
              <span class="font-semibold">{{ s.title }}</span>
              <span class="hidden min-w-0 flex-1 truncate text-sm text-muted sm:block">{{ s.summary }}</span>
              <span aria-hidden="true" class="text-primary transition-transform group-hover:translate-x-1">→</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </section>
  </article>
</template>
