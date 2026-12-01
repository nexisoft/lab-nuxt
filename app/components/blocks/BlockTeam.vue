<!-- app/components/blocks/BlockTeam.vue -->
<script setup lang="ts">
import type { TeamBlock } from '#shared/types/site'

defineProps<{ block: TeamBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :heading="block.heading" :text="block.text" />
    <div class="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="m in block.items" :key="m.name" class="card p-6">
        <div
          class="flex h-12 w-12 items-center justify-center rounded-btn bg-primary text-sm font-bold text-primary-fg"
        >
          {{ m.initials }}
        </div>
        <h3 class="mt-4 text-lg font-semibold text-fg">{{ m.name }}</h3>
        <p class="text-xs font-medium text-primary">{{ m.role }}</p>
        <p v-if="m.bio" class="mt-3 text-sm leading-relaxed text-muted">{{ m.bio }}</p>
      </div>
    </div>
  </BlockSection>
</template>
