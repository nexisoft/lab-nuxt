<!-- app/components/product/ProductButton.vue -->
<!-- A product's main button ("Request a demo", "Start a free trial"). Addresses outside the site
     open in a new tab, and say so to screen readers. -->
<script setup lang="ts">
import type { Link } from '#shared/types/site'
import { isOutsideLink } from '#shared/utils/products'

const props = defineProps<{ link: Link }>()
const outside = computed(() => isOutsideLink(props.link.to))
</script>

<template>
  <NuxtLink
    :to="link.to"
    :target="outside ? '_blank' : undefined"
    :rel="outside ? 'noopener' : undefined"
    class="btn btn-primary"
  >
    {{ link.label }}
    <template v-if="outside">
      <svg
        class="h-3.5 w-3.5"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        aria-hidden="true"
      >
        <path d="M6 3h7v7M13 3 4 12" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span class="sr-only">(opens in a new tab)</span>
    </template>
  </NuxtLink>
</template>
