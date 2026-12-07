<!-- app/components/product/ProductRow.vue -->
<!-- One product beside its live preview: kind, name, summary, facts, the main button and a link
     to its page. Used by the Products block ("rows"); every second row puts the preview first. -->
<script setup lang="ts">
import type { ProductSummary } from '#shared/types/site'

withDefaults(defineProps<{ product: ProductSummary; as?: 'h2' | 'h3'; flip?: boolean }>(), { as: 'h3' })
</script>

<template>
  <article class="grid items-center gap-10 border-t border-border py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
    <div :class="flip && 'lg:order-2'">
      <p v-if="product.category" class="eyebrow">{{ product.category }}</p>
      <component :is="as" class="product-name mt-3 font-heading text-4xl font-bold tracking-tight text-fg sm:text-5xl">
        <NuxtLink :to="`/products/${product.slug}`" class="hover:text-primary">{{ product.title }}</NuxtLink>
      </component>
      <p class="mt-4 max-w-[44ch] text-muted">{{ product.summary }}</p>
      <ul v-if="product.facts.length" class="mt-5 flex flex-wrap gap-2">
        <li
          v-for="fact in product.facts"
          :key="fact"
          class="rounded-full border border-border px-3 py-1 text-sm text-fg"
        >
          {{ fact }}
        </li>
      </ul>
      <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <ProductButton v-if="product.link" :link="product.link" />
        <NuxtLink
          :to="`/products/${product.slug}`"
          class="group tap-target inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          About {{ product.title }}
          <span aria-hidden="true" class="transition-transform group-hover:translate-x-1">→</span>
        </NuxtLink>
      </div>
    </div>
    <ProductPreview v-if="product.preview" :name="product.title" :preview="product.preview" />
  </article>
</template>
