<!-- app/components/content/ContentSteps.vue -->
<!-- Numbered steps ("How it works") in two columns, each under a line in the brand colour. -->
<script setup lang="ts">
import type { TitledItem } from '#shared/types/site'

defineProps<{ steps: TitledItem[] }>()
</script>

<template>
  <ol class="grid gap-6 sm:grid-cols-2">
    <li v-for="(step, i) in steps" :key="step.title" class="border-t-2 border-primary pt-4">
      <span class="text-sm font-semibold text-primary">{{ String(i + 1).padStart(2, '0') }}</span>
      <h3 class="mt-1 font-semibold text-fg">{{ step.title }}</h3>
      <p v-if="step.text" class="mt-1 text-sm text-muted">{{ step.text }}</p>
    </li>
  </ol>
</template>
