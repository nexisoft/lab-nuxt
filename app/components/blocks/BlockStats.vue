<!-- app/components/blocks/BlockStats.vue -->
<script setup lang="ts">
import type { StatsBlock } from '#shared/types/site'

defineProps<{ block: StatsBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" default-spacing="sm" :first="first">
    <div class="grid grid-cols-2 gap-6 lg:grid-cols-4">
      <div
        v-for="stat in block.items"
        :key="stat.label"
        class="text-center"
        :class="block.variant === 'cards' && 'card p-6'"
      >
        <p class="font-heading text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">{{ stat.value }}</p>
        <p class="mt-1.5 text-sm font-medium text-muted">{{ stat.label }}</p>
      </div>
    </div>
  </BlockSection>
</template>
