<!-- app/components/content/ContentCta.vue -->
<!-- The one next step at the bottom of an inner page: a heading, a line and the main button. -->
<script setup lang="ts">
defineProps<{ heading: string; text?: string; to: string; label: string }>()
</script>

<template>
  <div class="on-primary rounded-card bg-primary px-6 py-10 text-primary-fg sm:px-12">
    <h2 class="font-heading text-2xl font-semibold sm:text-3xl">{{ heading }}</h2>
    <p v-if="text" class="mt-2 max-w-xl opacity-90">{{ text }}</p>
    <NuxtLink :to="to" class="btn mt-6 bg-primary-fg text-primary hover:opacity-90">{{ label }}</NuxtLink>
  </div>
</template>
