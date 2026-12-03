<!-- app/components/site/SiteDecoration.vue -->
<script setup lang="ts">
// Seasonal decoration chosen by the live campaign. Each one is loaded only when active.
const { site } = useSite()
const decorations = {
  'flag-ribbon': defineAsyncComponent(() => import('../decorations/FlagRibbon.vue')),
  snow: defineAsyncComponent(() => import('../decorations/Snowfall.vue')),
  confetti: defineAsyncComponent(() => import('../decorations/Confetti.vue')),
} as const
const component = computed(() => {
  const d = site.value.decoration
  return d === 'none' ? null : decorations[d]
})
</script>

<template>
  <component :is="component" v-if="component" :options="site.decorationOptions" />
</template>
