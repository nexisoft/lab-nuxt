<!-- app/components/blocks/BlockTestimonials.vue -->
<script setup lang="ts">
import type { TestimonialsBlock } from '#shared/types/site'

const props = defineProps<{ block: TestimonialsBlock; first?: boolean }>()
const featured = computed(() => props.block.items[0])
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" center />
    <figure v-if="block.variant === 'single' && featured" class="mx-auto mt-10 max-w-3xl text-center">
      <blockquote class="font-heading text-2xl leading-snug font-medium text-fg sm:text-3xl">
        &ldquo;{{ featured.quote }}&rdquo;
      </blockquote>
      <figcaption class="mt-6 text-sm text-muted">
        <strong class="text-fg">{{ featured.author }}</strong><span v-if="featured.role"> · {{ featured.role }}</span>
      </figcaption>
    </figure>
    <div v-else class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
      <figure v-for="t in block.items" :key="t.author" class="card flex flex-col justify-between p-6">
        <blockquote class="text-sm leading-relaxed text-fg">&ldquo;{{ t.quote }}&rdquo;</blockquote>
        <figcaption class="mt-6 border-t border-border pt-4">
          <div class="text-sm font-semibold text-fg">{{ t.author }}</div>
          <div v-if="t.role" class="text-xs text-muted">{{ t.role }}</div>
        </figcaption>
      </figure>
    </div>
  </BlockSection>
</template>
