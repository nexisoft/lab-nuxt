<!-- app/components/decorations/Snowfall.vue -->
<!-- CSS-only snowfall. Colour, amount, speed and flake size come from the campaign.
     Pointer events off, hidden for reduced motion or motion level "none". -->
<script setup lang="ts">
import type { DecorationOptions } from '#shared/types/site'
import { snowSettings } from '#shared/utils/decoration'

const props = defineProps<{ options?: DecorationOptions }>()
// Fixed positions so server and client render the same markup (no hydration mismatch).
const flakes = computed(() => {
  const { colors, count, slowness, size } = snowSettings(props.options)
  return Array.from({ length: count }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i * 0.7) % 9,
    duration: Math.round((8 + ((i * 3) % 7)) * slowness * 10) / 10,
    size: size + (i % 4) * Math.ceil(size / 2),
    color: colors[i % colors.length],
  }))
})
</script>

<template>
  <div class="snow" aria-hidden="true">
    <span
      v-for="(f, i) in flakes"
      :key="i"
      :style="{
        left: `${f.left}%`,
        width: `${f.size}px`,
        height: `${f.size}px`,
        background: f.color,
        animationDelay: `${f.delay}s`,
        animationDuration: `${f.duration}s`,
      }"
    />
  </div>
</template>

<style scoped>
.snow {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 50;
}
.snow span {
  position: absolute;
  top: -12px;
  border-radius: 9999px;
  opacity: 0.95;
  /* A soft edge, so white flakes still show on a white page. */
  box-shadow: 0 0 3px 1px rgb(40 60 90 / 0.22);
  animation: fall linear infinite;
}
@keyframes fall {
  to {
    transform: translate3d(30px, 105vh, 0);
  }
}
:global(html[data-motion='none']) .snow {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .snow {
    display: none;
  }
}
</style>
