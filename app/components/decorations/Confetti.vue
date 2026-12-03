<!-- app/components/decorations/Confetti.vue -->
<!-- Confetti: one burst on page load, or falling all the time. Colours, amount and speed come
     from the campaign (theme colours by default). Skipped for reduced motion. -->
<script setup lang="ts">
import type { DecorationOptions } from '#shared/types/site'
import { confettiSettings } from '#shared/utils/decoration'

const props = defineProps<{ options?: DecorationOptions }>()
// Fixed positions so server and client render the same markup (no hydration mismatch).
const pieces = computed(() => {
  const { colors, count, duration, loop } = confettiSettings(props.options)
  return Array.from({ length: count }, (_, i) => ({
    left: (i * 29) % 100,
    // A burst starts within the first 1.4 s; a loop spreads pieces over the whole fall.
    delay: loop ? ((i * 7) % count) * (duration / count) : (i % 12) * 0.12,
    rotate: (i * 47) % 360,
    color: colors[i % colors.length],
    duration: duration * (0.85 + ((i * 13) % 30) / 100),
    iterations: loop ? 'infinite' : '1',
  }))
})
</script>

<template>
  <div class="confetti" aria-hidden="true">
    <span
      v-for="(p, i) in pieces"
      :key="i"
      :style="{
        left: `${p.left}%`,
        background: p.color,
        animationDelay: `${p.delay}s`,
        animationDuration: `${p.duration}s`,
        animationIterationCount: p.iterations,
        transform: `rotate(${p.rotate}deg)`,
      }"
    />
  </div>
</template>

<style scoped>
.confetti {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 50;
}
.confetti span {
  position: absolute;
  top: -16px;
  width: 8px;
  height: 14px;
  border-radius: 2px;
  opacity: 0;
  animation: burst 3.2s ease-in forwards;
}
@keyframes burst {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(100vh) rotate(540deg);
  }
}
:global(html[data-motion='none']) .confetti {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .confetti {
    display: none;
  }
}
</style>
