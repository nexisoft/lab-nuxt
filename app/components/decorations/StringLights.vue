<!-- app/components/decorations/StringLights.vue -->
<!-- A string of bulbs hanging under the menu, switched on by a campaign. CSS only. The bulbs
     twinkle; with reduced motion or motion level "none" they stay lit and still.
     More bulbs than any screen is wide are drawn; the rest is cut off. -->
<script setup lang="ts">
const COLORS = ['#f2b632', '#e0342f', '#2fa84f', '#2f86d6']
const bulbs = Array.from({ length: 64 }, (_, i) => ({
  color: COLORS[i % COLORS.length],
  delay: `${((i * 7) % 16) / 10}s`,
}))
</script>

<template>
  <div class="lights" aria-hidden="true">
    <span v-for="(b, i) in bulbs" :key="i" class="light" :style="{ '--bulb': b.color, '--delay': b.delay }">
      <i />
    </span>
  </div>
</template>

<style scoped>
.lights {
  position: absolute;
  inset-inline: 0;
  top: 100%;
  display: flex;
  height: 1.75rem;
  overflow: hidden;
  pointer-events: none;
}
.light {
  position: relative;
  flex: 0 0 3rem;
}
/* The wire: a shallow curve from one bulb holder to the next. */
.light::before {
  content: '';
  position: absolute;
  inset-inline: 0;
  top: -0.5rem;
  height: 1rem;
  border-bottom: 1.5px solid #3d5a45;
  border-radius: 0 0 50% 50%;
}
.light i {
  position: absolute;
  top: 0.6rem;
  left: calc(50% - 0.3rem);
  width: 0.6rem;
  height: 0.85rem;
  border-radius: 45% 45% 50% 50%;
  background: var(--bulb);
  box-shadow: 0 0 0.6rem 0.15rem color-mix(in srgb, var(--bulb) 60%, transparent);
  animation: twinkle 1.8s ease-in-out var(--delay) infinite alternate;
}
/* The holder on the wire. */
.light i::before {
  content: '';
  position: absolute;
  top: -0.18rem;
  left: 0.15rem;
  width: 0.3rem;
  height: 0.22rem;
  background: #3d5a45;
}
@keyframes twinkle {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.45;
    box-shadow: 0 0 0.2rem transparent;
  }
}
:global(html[data-motion='none']) .light i {
  animation: none;
}
@media (prefers-reduced-motion: reduce) {
  .light i {
    animation: none;
  }
}
</style>
