<!-- app/components/decorations/LogoAccessory.vue -->
<!--
  Seasonal item drawn on the logo: Santa hat, snow cap, Kenyan flag pin, party hat, crescent.
  Editors pick the corner, size, tilt and a small offset in the campaign, so it fits any logo.
  Sized relative to the logo mark (--mark-h), so it scales with the header and footer.
  Inline SVG: no extra request, sharp at any size. Decorative only (aria-hidden).
-->
<script setup lang="ts">
import type { LogoAccessory } from '#shared/types/site'

const props = defineProps<{ accessory: LogoAccessory }>()

// The logo appears in the header and the footer: each copy needs its own clip-path id.
const clipId = useId()

const SIZES = { sm: 0.6, md: 0.85, lg: 1.15 } as const

const style = computed(() => {
  const { corner, size, tilt, offsetX, offsetY } = props.accessory
  const [v, h] = corner.split('-') as ['top' | 'bottom', 'left' | 'right']
  // Centre the item on the chosen corner, then nudge it.
  const tx = h === 'left' ? -40 : 40
  const ty = v === 'top' ? -55 : 40
  return {
    width: `calc(var(--mark-h, 36px) * ${SIZES[size] ?? SIZES.md})`,
    [v]: 0,
    [h]: 0,
    transform: `translate(calc(${tx}% + ${offsetX}px), calc(${ty}% + ${offsetY}px)) rotate(${tilt}deg)`,
  }
})
</script>

<template>
  <span class="logo-accessory" :style="style" aria-hidden="true">
    <!-- Santa hat -->
    <svg v-if="accessory.kind === 'santa-hat'" viewBox="0 0 64 56">
      <path d="M8 44 C10 22 24 6 42 6 C52 6 58 14 56 26 C52 20 46 18 42 22 C38 30 40 38 44 44 Z" fill="#d42a2a" />
      <path d="M42 22 C46 18 52 20 56 26" fill="none" stroke="#a51d1d" stroke-width="2" />
      <circle cx="56" cy="28" r="6.5" fill="#ffffff" stroke="#e6e6e6" stroke-width="1" />
      <rect x="4" y="40" width="44" height="12" rx="6" fill="#ffffff" stroke="#e6e6e6" stroke-width="1" />
    </svg>

    <!-- Snow cap: a drift of snow sitting on the edge -->
    <svg v-else-if="accessory.kind === 'snow-cap'" viewBox="0 0 64 28">
      <path
        d="M2 24 C2 14 8 10 14 12 C16 4 26 2 32 8 C38 2 50 4 52 12 C58 10 62 16 62 24 Z"
        fill="#ffffff"
        stroke="#cfe3f5"
        stroke-width="1.5"
      />
      <path d="M10 22 C18 20 26 21 32 19 C40 21 48 20 56 22" fill="none" stroke="#cfe3f5" stroke-width="1.5" />
    </svg>

    <!-- Kenyan flag pin (colours set by the Constitution) -->
    <svg v-else-if="accessory.kind === 'flag-pin'" viewBox="0 0 48 48">
      <clipPath :id="clipId"><circle cx="24" cy="24" r="21" /></clipPath>
      <g :clip-path="`url(#${clipId})`">
        <rect x="0" y="0" width="48" height="14" fill="#000000" />
        <rect x="0" y="14" width="48" height="3" fill="#ffffff" />
        <rect x="0" y="17" width="48" height="14" fill="#bb0000" />
        <rect x="0" y="31" width="48" height="3" fill="#ffffff" />
        <rect x="0" y="34" width="48" height="14" fill="#006600" />
        <ellipse cx="24" cy="24" rx="5.5" ry="12" fill="#bb0000" stroke="#000000" stroke-width="1.5" />
        <path d="M24 13 V35" stroke="#ffffff" stroke-width="1.2" />
      </g>
      <circle cx="24" cy="24" r="21" fill="none" stroke="#d9b44a" stroke-width="3" />
    </svg>

    <!-- Party hat -->
    <svg v-else-if="accessory.kind === 'party-hat'" viewBox="0 0 48 60">
      <path d="M24 6 L42 54 H6 Z" fill="#7c3aed" />
      <path d="M17 24 L31 24 M12 38 L36 38" stroke="#facc15" stroke-width="5" />
      <circle cx="24" cy="6" r="5" fill="#f472b6" />
      <rect x="4" y="51" width="40" height="7" rx="3.5" fill="#facc15" />
    </svg>

    <!-- Crescent and star (Eid) -->
    <svg v-else-if="accessory.kind === 'crescent'" viewBox="0 0 48 48">
      <path d="M30 6 A19 19 0 1 0 30 42 A15 15 0 1 1 30 6 Z" fill="#e8b923" />
      <path
        d="M36 17 L37.8 21.6 L42.6 21.8 L38.8 24.8 L40.2 29.4 L36 26.6 L31.8 29.4 L33.2 24.8 L29.4 21.8 L34.2 21.6 Z"
        fill="#e8b923"
      />
    </svg>
  </span>
</template>

<style scoped>
.logo-accessory {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  transform-origin: center;
  filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.25));
}
.logo-accessory svg {
  display: block;
  width: 100%;
  height: auto;
}
</style>
