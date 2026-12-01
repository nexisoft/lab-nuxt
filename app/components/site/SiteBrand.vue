<!-- app/components/site/SiteBrand.vue -->
<script setup lang="ts">
// `inverted` = white text, for a transparent navbar over a photo.
withDefaults(defineProps<{ size?: 'sm' | 'md'; inverted?: boolean }>(), { size: 'md', inverted: false })
const { siteName } = useSite()
</script>

<template>
  <span class="flex items-center gap-2.5 font-bold tracking-tight" :class="inverted ? 'text-white' : 'text-fg'">
    <span
      class="flex items-center justify-center rounded-btn bg-primary font-extrabold text-primary-fg"
      :class="size === 'sm' ? 'h-8 w-8 text-sm' : 'h-9 w-9 text-sm'"
      aria-hidden="true"
    >
      {{ siteName.charAt(0) }}
    </span>
    <span class="font-heading text-lg">{{ siteName }}</span>
  </span>
</template>
