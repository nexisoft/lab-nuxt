<!-- app/components/site/SiteMark.vue -->
<!-- The brand mark from Site settings → Brand → Mark, drawn inline in the theme's colours (so it
     follows light and dark mode). With `draw`, each path is traced as a line and then filled in,
     one after another, on page load; visitors who ask for less motion see it finished. CSS only,
     so it also works before scripts load. Decoration: hidden from screen readers. -->
<script setup lang="ts">
defineProps<{ draw?: boolean }>()
const { brand } = useSite()
const mark = computed(() => brand.value.mark)
</script>

<template>
  <svg v-if="mark" :viewBox="mark.viewBox" class="mark" :class="{ draw }" aria-hidden="true" focusable="false">
    <path
      v-for="(p, i) in mark.paths"
      :key="i"
      :d="p.d"
      pathLength="1"
      :class="p.tone === 'accent' ? 'accent' : 'primary'"
      :style="{ '--i': i }"
    />
  </svg>
</template>

<style scoped>
.mark {
  display: block;
  overflow: visible;
}
.primary {
  --f: var(--ds-primary);
}
.accent {
  --f: var(--ds-accent);
}
path {
  fill: var(--f);
  stroke: var(--f);
  stroke-width: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .draw path {
    fill: transparent;
    stroke-width: 2.5;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation:
      draw 2.4s cubic-bezier(0.22, 1, 0.36, 1) calc(0.2s + var(--i) * 0.4s) forwards,
      fill-in 1.2s ease calc(2s + var(--i) * 0.3s) forwards;
  }
  html[data-motion='none'] .draw path {
    fill: var(--f);
    stroke-width: 0;
    animation: none;
  }
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes fill-in {
  to {
    fill: var(--f);
    stroke-width: 0;
  }
}
</style>
