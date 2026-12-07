<!-- app/components/blocks/BlockProducts.vue -->
<!-- Products on any page. "rows": each product beside its live preview, alternating sides;
     "cards": a compact grid linking to the product pages. -->
<script setup lang="ts">
import type { ProductsBlock } from '#shared/types/site'

const props = defineProps<{ block: ProductsBlock; first?: boolean }>()
const { data: list } = await useFetch('/api/products', { key: 'products', default: () => [] })
const products = computed(() => (props.block.limit ? list.value.slice(0, props.block.limit) : list.value))
const itemHeading = computed(() => (props.first || !props.block.heading ? 'h2' : 'h3'))
</script>

<template>
  <BlockSection v-if="products.length" :settings="block.settings" :first="first">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
      <NuxtLink
        v-if="block.link?.to"
        :to="block.link.to"
        class="tap-target text-sm font-semibold text-primary hover:underline"
      >
        {{ block.link.label }} →
      </NuxtLink>
    </div>

    <ul v-if="block.variant === 'cards'" class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="p in products" :key="p.slug"><ProductCard :product="p" :as="itemHeading" /></li>
    </ul>
    <div v-else class="mt-10 border-b border-border">
      <ProductRow v-for="(p, i) in products" :key="p.slug" :product="p" :as="itemHeading" :flip="i % 2 === 1" />
    </div>
  </BlockSection>
</template>
