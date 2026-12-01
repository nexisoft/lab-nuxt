<!-- app/components/decorations/Snowfall.vue -->
<!-- CSS-only snowfall. Pointer events off, hidden for reduced motion or motion level "none". -->
<script setup lang="ts">
// Fixed positions so server and client render the same markup (no hydration mismatch).
const flakes = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 0.7) % 9,
  duration: 8 + ((i * 3) % 7),
  size: 4 + (i % 4) * 2,
}))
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
  background: color-mix(in oklab, var(--ds-muted) 35%, var(--ds-bg));
  opacity: 0.9;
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
