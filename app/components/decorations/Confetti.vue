<!-- app/components/decorations/Confetti.vue -->
<!-- A short confetti burst on page load, in theme colours. Skipped for reduced motion. -->
<script setup lang="ts">
const pieces = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 29) % 100,
  delay: (i % 12) * 0.12,
  rotate: (i * 47) % 360,
  color: ['var(--ds-primary)', 'var(--ds-accent)', 'var(--ds-secondary)'][i % 3],
}))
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
