<!-- app/components/blocks/BlockDivider.vue -->
<!-- A thin line between two sections. "swoosh" and "wave" are curves in the brand colour that draw
     themselves once when scrolled to (drawn at once for visitors who ask for less motion, and
     when scripts are off); "line" is a plain hairline. Decoration only: hidden from screen readers. -->
<script setup lang="ts">
import type { DividerBlock } from '#shared/types/site'

const props = defineProps<{ block: DividerBlock; first?: boolean }>()

const PATHS = {
  swoosh: 'M0 62C260 66 420 8 640 20S1010 74 1200 14',
  wave: 'M0 18C240 12 470 70 700 58S1020 6 1200 30',
} as const
const path = computed(() => (props.block.variant === 'line' ? null : PATHS[props.block.variant ?? 'swoosh']))
</script>

<template>
  <div class="container-site" aria-hidden="true">
    <svg v-if="path" v-reveal="'fade-in'" class="swoosh" viewBox="0 0 1200 80" preserveAspectRatio="none">
      <path pathLength="1" :d="path" />
    </svg>
    <hr v-else class="my-6 border-border" />
  </div>
</template>

<style scoped>
.swoosh {
  display: block;
  width: 100%;
  height: clamp(40px, 6vw, 80px);
  overflow: visible;
}
.swoosh path {
  fill: none;
  stroke: var(--ds-primary);
  stroke-width: 1.5;
  opacity: 0.6;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}
/* Hidden until scrolled to, only when scripts run and motion is allowed (see v-reveal). No
   fallback timer like other sections have: if scripts break, a missing decorative line is harmless,
   and a timer would draw lines lower down the page before anyone sees them. */
html.js:not([data-motion='none']) .swoosh[data-reveal]:not([data-revealed]) path {
  stroke-dashoffset: 1;
}
.swoosh[data-revealed] path {
  transition: stroke-dashoffset 2s cubic-bezier(0.22, 1, 0.36, 1);
}
@media (prefers-reduced-motion: reduce) {
  .swoosh path {
    stroke-dashoffset: 0 !important;
    transition: none !important;
  }
}
</style>
