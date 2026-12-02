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
      <div class="divide-y divide-border" :class="block.variant === 'two-column' ? 'lg:col-span-2' : 'mt-10'">
        <details v-for="item in block.items" :key="item.q" class="group py-5">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-fg">
            {{ item.q }}
            <span class="text-primary transition group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p class="mt-3 text-sm leading-relaxed text-muted">{{ item.a }}</p>
        </details>
      </div>
    </div>
  </BlockSection>
</template>
