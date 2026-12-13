<!-- app/components/product/ProductVisual.vue -->
<!-- What sits beside a product's name: the picture of its screen when the CMS has one, otherwise
     the live preview drawn from CMS text. The picture gets the same window frame as the preview.
     `eager` for the product page, where it is near the top; product rows load it lazily. -->
<script setup lang="ts">
import type { ProductSummary } from '#shared/types/site'

defineProps<{ product: Pick<ProductSummary, 'title' | 'screenshot' | 'preview'>; eager?: boolean }>()
</script>

<template>
  <figure
    v-if="product.screenshot"
    class="overflow-hidden rounded-card border border-border bg-bg shadow-xl shadow-black/5"
  >
    <SiteImage
      :image="product.screenshot"
      sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
      :loading="eager ? 'eager' : 'lazy'"
      class="block h-auto w-full"
    />
  </figure>
  <ProductPreview v-else-if="product.preview" :name="product.title" :preview="product.preview" />
</template>
