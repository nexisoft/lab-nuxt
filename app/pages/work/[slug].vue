<!-- app/pages/work/[slug].vue -->
<!-- One case study: header, key facts, the challenge, what we built (with screenshots), how it works,
     the result, behind the build, then a call to action and two related case studies. Sections with
     nothing in them are left out. -->
<script setup lang="ts">
import { relatedCaseStudies } from '#shared/utils/caseStudies'

const route = useRoute()
const slug = String(route.params.slug || '')

const [{ data: cs, error }, { data: all }] = await Promise.all([
  useFetch(`/api/work/${slug}`, { key: `work:${slug}` }),
  useFetch('/api/work', { key: 'work', default: () => [] }),
])

if (error.value || !cs.value) {
  throw createError({ statusCode: 404, statusMessage: 'Case study not found', data: { path: route.path }, fatal: true })
}

// As many columns as facts on wide screens (Tailwind needs the full class names).
const FACT_COLUMNS: Record<number, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

const related = computed(() => (cs.value ? relatedCaseStudies(all.value, cs.value) : []))
const { siteUrl, cta } = useSite()

usePageSeo(() => {
  const c = cs.value!
  return {
    title: c.title,
    description: c.summary,
    seo: c.seo,
    fallbackImage: c.cover,
    type: 'article',
    publishedTime: c.publishedAt,
    modifiedTime: c.updatedAt,
    jsonLd: [
      caseStudyLd(siteUrl.value, c, pickShareImage(c.seo?.image, c.cover)),
      breadcrumbLd(siteUrl.value, route.path, c.title),
    ],
  }
})
</script>

<template>
  <article v-if="cs">
    <!-- Header -->
    <header class="container-site pt-12 sm:pt-16">
      <NuxtLink to="/work" class="text-sm font-medium text-primary hover:underline">← All work</NuxtLink>
      <div class="mt-8 max-w-3xl">
        <p class="eyebrow">{{ cs.client }} · {{ cs.industry }}</p>
        <h1 class="mt-3 font-heading text-4xl leading-tight font-semibold tracking-tight text-fg sm:text-5xl">
          {{ cs.title }}
        </h1>
        <p class="mt-5 text-lg text-muted">{{ cs.summary }}</p>
        <div class="mt-6 flex flex-wrap items-center gap-2">
          <span v-for="s in cs.services" :key="s" class="rounded-full border border-border px-3 py-1 text-sm text-fg">
            {{ s }}
          </span>
          <a
            v-if="cs.website"
            :href="cs.website"
            target="_blank"
            rel="noopener"
            class="ml-1 text-sm font-medium text-primary hover:underline"
            >Visit the live site →</a
          >
        </div>
      </div>
    </header>

    <!-- Cover -->
    <div v-if="cs.cover" class="container-site mt-12">
      <img
        :src="cs.cover.src"
        :alt="cs.cover.alt"
        class="w-full rounded-card border border-border bg-surface shadow-lg"
        fetchpriority="high"
      />
    </div>

    <!-- Key facts -->
    <div v-if="cs.facts.length" class="container-site mt-12">
      <dl
        class="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border"
        :class="FACT_COLUMNS[cs.facts.length]"
      >
        <!-- An odd last fact spans both columns on phones, so no empty box is left. -->
        <div
          v-for="(fact, i) in cs.facts"
          :key="fact.label"
          class="bg-bg p-5 sm:p-6"
          :class="{ 'col-span-2 lg:col-span-1': cs.facts.length % 2 === 1 && i === cs.facts.length - 1 }"
        >
          <dt v-if="fact.value" class="font-heading text-3xl font-semibold text-fg">{{ fact.value }}</dt>
          <dd :class="fact.value ? 'mt-1 text-sm text-muted' : 'font-heading text-lg font-semibold text-fg'">
            {{ fact.label }}
          </dd>
        </div>
      </dl>
    </div>

    <div class="container-site mt-16 grid gap-16 sm:mt-20">
      <!-- The challenge / What we built -->
      <section class="grid gap-4 lg:grid-cols-12">
        <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">The challenge</h2>
        <!-- eslint-disable-next-line vue/no-v-html -- trusted HTML from the CMS editor -->
        <div class="prose-site lg:col-span-8 [&>*:first-child]:mt-0" v-html="cs.challengeHtml" />
      </section>
      <section class="grid gap-4 lg:grid-cols-12">
        <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">What we built</h2>
        <!-- eslint-disable-next-line vue/no-v-html -- trusted HTML from the CMS editor -->
        <div class="prose-site lg:col-span-8 [&>*:first-child]:mt-0" v-html="cs.solutionHtml" />
      </section>

      <!-- Screenshots -->
      <div v-if="cs.gallery.length" class="grid gap-8 sm:grid-cols-2">
        <figure
          v-for="(shot, i) in cs.gallery"
          :key="i"
          :class="{ 'sm:col-span-2': cs.gallery.length % 2 === 1 && i === 0 }"
        >
          <img
            :src="shot.image.src"
            :alt="shot.image.alt"
            loading="lazy"
            class="w-full rounded-card border border-border bg-surface"
          />
          <figcaption v-if="shot.caption" class="mt-3 text-sm text-muted">{{ shot.caption }}</figcaption>
        </figure>
      </div>

      <!-- How it works -->
      <section v-if="cs.steps.length" class="grid gap-6 lg:grid-cols-12">
        <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">How it works</h2>
        <ol class="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          <li v-for="(step, i) in cs.steps" :key="step.title" class="border-t-2 border-primary pt-4">
            <span class="text-sm font-semibold text-primary">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3 class="mt-1 font-semibold text-fg">{{ step.title }}</h3>
            <p v-if="step.text" class="mt-1 text-sm text-muted">{{ step.text }}</p>
          </li>
        </ol>
      </section>

      <!-- The result -->
      <section v-if="cs.resultHtml || cs.quote" class="grid gap-4 lg:grid-cols-12">
        <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">The result</h2>
        <div class="lg:col-span-8">
          <!-- eslint-disable-next-line vue/no-v-html -- trusted HTML from the CMS editor -->
          <div v-if="cs.resultHtml" class="prose-site [&>*:first-child]:mt-0" v-html="cs.resultHtml" />
          <blockquote v-if="cs.quote" class="mt-8 border-l-4 border-primary pl-6">
            <p class="font-heading text-xl leading-snug text-fg sm:text-2xl">“{{ cs.quote.text }}”</p>
            <footer class="mt-3 text-sm text-muted">
              {{ cs.quote.name }}<span v-if="cs.quote.role">, {{ cs.quote.role }}</span>
            </footer>
          </blockquote>
        </div>
      </section>

      <!-- Behind the build -->
      <section v-if="cs.role || cs.stack.length" class="grid gap-4 lg:grid-cols-12">
        <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">Behind the build</h2>
        <div class="lg:col-span-8">
          <p v-if="cs.role" class="text-fg">{{ cs.role }}</p>
          <ul v-if="cs.stack.length" class="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
            <li v-for="t in cs.stack" :key="t" class="rounded-full bg-surface px-3 py-1 text-sm text-fg">{{ t }}</li>
          </ul>
        </div>
      </section>
    </div>

    <!-- Next step -->
    <section class="container-site mt-20 mb-20 sm:mt-24">
      <div class="on-primary rounded-card bg-primary px-6 py-10 text-primary-fg sm:px-12">
        <h2 class="font-heading text-2xl font-semibold sm:text-3xl">Need something similar?</h2>
        <p class="mt-2 max-w-xl opacity-90">Tell us what you need and we will tell you how we would build it.</p>
        <NuxtLink :to="cta.to" class="btn mt-6 bg-primary-fg text-primary hover:opacity-90">{{ cta.label }}</NuxtLink>
      </div>
      <div v-if="related.length" class="mt-16">
        <h2 class="font-heading text-2xl font-semibold text-fg">More work</h2>
        <div class="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          <WorkCard v-for="r in related" :key="r.slug" :case-study="r" />
        </div>
      </div>
    </section>
  </article>
</template>
