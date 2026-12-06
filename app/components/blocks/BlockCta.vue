<!-- app/components/blocks/BlockCta.vue -->
<script setup lang="ts">
import type { CtaBlock } from '#shared/types/site'

defineProps<{ block: CtaBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div
      v-if="block.variant !== 'centered'"
      class="on-primary flex flex-col items-start justify-between gap-6 rounded-card bg-primary px-8 py-12 text-primary-fg lg:flex-row lg:items-center lg:px-12"
    >
      <div class="max-w-2xl">
        <h2 class="text-2xl font-bold tracking-tight sm:text-3xl"><HeadingText :text="block.heading" /></h2>
        <p v-if="block.text" class="mt-2 text-sm opacity-90 sm:text-base">{{ block.text }}</p>
      </div>
      <NuxtLink :to="block.cta.to" class="btn btn-primary shrink-0">{{ block.cta.label }}</NuxtLink>
    </div>
    <div v-else class="mx-auto max-w-2xl text-center">
      <h2 class="text-3xl font-bold tracking-tight text-fg"><HeadingText :text="block.heading" /></h2>
      <p v-if="block.text" class="mt-3 text-muted">{{ block.text }}</p>
      <NuxtLink :to="block.cta.to" class="btn btn-primary mt-8">{{ block.cta.label }}</NuxtLink>
    </div>
  </BlockSection>
</template>
