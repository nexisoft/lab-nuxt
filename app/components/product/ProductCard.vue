<!-- app/components/product/ProductCard.vue -->
<!-- One product as a card: logo or initial, kind, name and tagline. The whole card links to the
     product page. Used by the Products block ("cards") and under a product page. -->
<script setup lang="ts">
import type { ProductSummary } from '#shared/types/site'

withDefaults(defineProps<{ product: ProductSummary; as?: 'h2' | 'h3' }>(), { as: 'h3' })
</script>

<template>
  <NuxtLink
    :to="`/products/${product.slug}`"
    class="group flex h-full gap-4 rounded-card border border-border bg-bg p-6 transition hover:border-primary hover:shadow-lg"
  >
    <SiteImage
      v-if="product.logo"
      :image="product.logo"
      sizes="48px"
      loading="lazy"
      class="size-12 shrink-0 rounded-[0.75rem] object-contain"
    />
    <span
      v-else
      aria-hidden="true"
      class="grid size-12 shrink-0 place-items-center rounded-[0.75rem] bg-surface font-heading text-xl font-bold text-primary"
    >
      {{ product.title.charAt(0) }}
    </span>
    <span class="min-w-0">
      <span v-if="product.category" class="block text-xs font-semibold tracking-wider text-muted uppercase">
        {{ product.category }}
      </span>
      <component :is="as" class="mt-1 font-heading text-xl font-semibold text-fg group-hover:text-primary">
        {{ product.title }}
      </component>
      <span class="mt-1 block text-sm text-muted">{{ product.tagline }}</span>
    </span>
  </NuxtLink>
</template>
