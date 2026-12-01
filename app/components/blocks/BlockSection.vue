<!-- app/components/blocks/BlockSection.vue -->
<!-- Shared wrapper: every block gets the same background, spacing, anchor and animation settings. -->
<script setup lang="ts">
import type { BlockSettings } from '#shared/types/site'

const props = defineProps<{ settings?: BlockSettings; defaultSpacing?: BlockSettings['spacing']; first?: boolean }>()

const bg = computed(() => {
  switch (props.settings?.background) {
    case 'surface':
      return 'bg-surface'
    case 'primary':
      return 'on-primary bg-primary text-primary-fg'
    default:
      return ''
  }
})
const spacing = computed(() => {
  const s = props.settings?.spacing ?? props.defaultSpacing ?? 'md'
  return s === 'none' ? '' : `section-${s}`
})
// The first block is above the fold: never hide it behind an animation (protects LCP).
const animation = computed(() => (props.first ? 'none' : (props.settings?.animation ?? 'fade-up')))
</script>

<template>
  <section :id="settings?.anchor" :class="[bg, spacing]" class="scroll-mt-24">
    <div v-reveal="animation" class="container-site">
      <slot />
    </div>
  </section>
</template>
