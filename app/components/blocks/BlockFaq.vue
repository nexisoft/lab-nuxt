<!-- app/components/blocks/BlockFaq.vue -->
<script setup lang="ts">
import type { FaqBlock } from '#shared/types/site'

// FAQ rich results: the page adds one FAQPage for all its FAQ sections (usePageSeo + faqLd).
defineProps<{ block: FaqBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div :class="block.variant === 'two-column' ? 'grid gap-10 lg:grid-cols-3' : 'mx-auto max-w-3xl'">
      <BlockHeading :heading="block.heading" :center="block.variant !== 'two-column'" />
      <FaqList :items="block.items" :class="block.variant === 'two-column' ? 'lg:col-span-2' : 'mt-10'" />
    </div>
  </BlockSection>
</template>
