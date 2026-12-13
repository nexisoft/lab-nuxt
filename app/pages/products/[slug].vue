<!-- app/pages/products/[slug].vue -->
<!-- One product: name, summary and main button beside its screen picture or live preview, then
     what it does, the features, a list (modules or business types), how to start, questions and
     answers, a contact prompt and the other products. Sections with nothing in them are left out. -->
<script setup lang="ts">
import { otherProducts } from '#shared/utils/products'
import { enquiryLink } from '#shared/utils/services'

const route = useRoute()
const slug = String(route.params.slug || '')

const [{ data: product, error }, { data: all }] = await Promise.all([
  useFetch(`/api/products/${slug}`, { key: `product:${slug}` }),
  useFetch('/api/products', { key: 'products', default: () => [] }),
])

if (error.value || !product.value) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', data: { path: route.path }, fatal: true })
}

const { siteUrl, cta } = useSite()
const others = computed(() => otherProducts(all.value, slug))
const enquire = computed(() => enquiryLink(cta.value.to, slug))

usePageSeo(() => {
  const p = product.value!
  return {
    title: p.tagline ? `${p.title}: ${p.tagline}` : p.title,
    description: p.summary,
    seo: p.seo,
    share: { kind: 'products', slug: p.slug, eyebrow: shareEyebrow('products', p) },
    jsonLd: [
      productLd(siteUrl.value, p, pickShareImage(p.seo?.image)),
      breadcrumbLd(siteUrl.value, route.path, p.title),
      faqLd([{ items: p.faqs }]),
    ],
  }
})
</script>

<template>
  <article v-if="product">
    <!-- Header, with the preview beside it on wide screens -->
    <header class="container-site pt-10 sm:pt-14">
      <PageBreadcrumb :items="[{ label: 'Products', to: '/products' }, { label: product.title }]" />
      <div
        class="mt-8 grid items-center gap-12"
        :class="(product.screenshot || product.preview) && 'lg:grid-cols-[1fr_1.1fr] lg:gap-16'"
      >
        <div class="max-w-3xl">
          <p v-if="product.category" class="eyebrow">{{ product.category }}</p>
          <h1 class="heading-hero mt-3 font-heading text-5xl leading-none font-bold tracking-tight text-fg sm:text-6xl">
            {{ product.title }}
          </h1>
          <p class="lead mt-5 text-lg text-muted">{{ product.summary }}</p>
          <ul v-if="product.facts.length" class="mt-6 flex flex-wrap gap-2">
            <li
              v-for="fact in product.facts"
              :key="fact"
              class="rounded-full border border-border px-3 py-1 text-sm text-fg"
            >
              {{ fact }}
            </li>
          </ul>
          <div class="mt-8 flex flex-wrap items-center gap-3">
            <ProductButton v-if="product.link" :link="product.link" />
            <NuxtLink :to="enquire" :class="product.link ? 'btn btn-secondary' : 'btn btn-primary'">
              Ask about {{ product.title }}
            </NuxtLink>
          </div>
        </div>
        <ProductVisual :product="product" eager />
      </div>
    </header>

    <div class="container-site mt-20 grid gap-16 sm:mt-24">
      <ContentSection v-if="product.bodyHtml" title="What it does" :html="product.bodyHtml" />

      <ContentSection v-if="product.features.length" title="Features">
        <ul class="grid gap-x-8 sm:grid-cols-2">
          <li v-for="item in product.features" :key="item.title" class="border-t border-border py-4">
            <h3 class="font-semibold text-fg">{{ item.title }}</h3>
            <p v-if="item.text" class="mt-1 text-sm text-muted">{{ item.text }}</p>
          </li>
        </ul>
      </ContentSection>

      <ContentSection v-if="product.list.length" :title="product.listTitle || 'Suits'">
        <ul class="flex flex-wrap gap-2">
          <li v-for="name in product.list" :key="name" class="rounded-full bg-surface px-4 py-2 text-sm text-fg">
            {{ name }}
          </li>
        </ul>
      </ContentSection>

      <ContentSection v-if="product.steps.length" title="How to start">
        <ContentSteps :steps="product.steps" />
      </ContentSection>

      <ContentSection v-if="product.faqs.length" title="Questions and answers">
        <FaqList :items="product.faqs" class="-mt-5" />
      </ContentSection>
    </div>

    <!-- Next step -->
    <section class="container-site mt-20 mb-20 sm:mt-24">
      <ContentCta
        :heading="product.ctaHeading || `Questions about ${product.title}?`"
        :text="product.ctaText || 'Tell us about your business and we will show you how it would work for you.'"
        :to="enquire"
        :label="cta.label"
      />

      <nav v-if="others.length" class="mt-16" aria-labelledby="more-products">
        <h2 id="more-products" class="font-heading text-2xl font-semibold text-fg">More products</h2>
        <ul class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="p in others" :key="p.slug"><ProductCard :product="p" /></li>
        </ul>
      </nav>
    </section>
  </article>
</template>
