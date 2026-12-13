<!-- app/components/blocks/BlockLogos.vue -->
<!-- Client or partner logos. "marquee": a slow strip that loops, pauses on hover or focus and has a
     pause button; "row": a still, centred row. Visitors who ask for less motion (or a theme with
     motion "none") get the still row. -->
<script setup lang="ts">
import type { LogoItem, LogosBlock } from '#shared/types/site'

const props = defineProps<{ block: LogosBlock; first?: boolean }>()

const items = computed(() => props.block.items ?? [])
const moving = computed(() => props.block.variant !== 'row' && items.value.length > 2)
// Names stand in for missing logos: grey like the logos beside them, full strength when every entry is a name.
const quiet = computed(() => items.value.some((i) => i.image))

// Each half of the strip holds at least 8 logos, so a short list still fills a wide screen.
// Only the first copy is read out; the repeats are hidden from screen readers and Tab.
const half = computed<{ item: LogoItem; hidden: boolean; key: string }[]>(() => {
  const copies = Math.max(1, Math.ceil(8 / Math.max(items.value.length, 1)))
  return Array.from({ length: copies }, (_, c) =>
    items.value.map((item, i) => ({ item, hidden: c > 0, key: `${c}-${i}` })),
  ).flat()
})
// The same speed whatever the number of logos.
const duration = computed(() => `${half.value.length * 4.5}s`)
const paused = ref(false)
</script>

<template>
  <BlockSection
    v-if="items.length"
    :settings="block.settings"
    default-spacing="sm"
    :first="first"
    :aria-label="block.heading || 'Clients'"
  >
    <component :is="first ? 'h1' : 'p'" v-if="block.heading" class="text-center text-base font-normal text-muted">
      {{ block.heading }}
    </component>

    <template v-if="moving">
      <div class="marquee mt-6" :class="{ paused }" :style="{ '--duration': duration }">
        <div class="marquee-track">
          <ul class="marquee-list">
            <li v-for="l in half" :key="l.key" :aria-hidden="l.hidden || undefined">
              <ContentLogo :item="l.item" :tone="block.tone" :hidden="l.hidden" :quiet="quiet" />
            </li>
          </ul>
          <ul class="marquee-list" aria-hidden="true">
            <li v-for="l in half" :key="l.key">
              <ContentLogo :item="l.item" :tone="block.tone" hidden :quiet="quiet" />
            </li>
          </ul>
        </div>
      </div>
      <div class="pause-row -mt-1 flex justify-end">
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full pointer-coarse:size-11 text-muted transition-colors hover:bg-surface hover:text-fg"
          @click="paused = !paused"
        >
          <span class="sr-only">{{ paused ? 'Move the logos' : 'Stop the logos' }}</span>
          <svg v-if="paused" viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l10-6.5z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          </svg>
        </button>
      </div>
    </template>

    <ul v-else class="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
      <li v-for="(item, i) in items" :key="i"><ContentLogo :item="item" :tone="block.tone" :quiet="quiet" /></li>
    </ul>
  </BlockSection>
</template>

<style scoped>
.marquee {
  --gap: clamp(2.5rem, 5vw, 4rem);
  overflow: hidden;
  padding-block: 0.5rem;
  /* The mask uses only the alpha channel; "black" means fully shown. */
  -webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
}
.marquee-track {
  display: flex;
  width: max-content;
  gap: var(--gap);
  animation: marquee var(--duration) linear infinite;
}
.marquee:is(:hover, :focus-within, .paused) .marquee-track {
  animation-play-state: paused;
}
.marquee-list {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--gap);
}
@keyframes marquee {
  to {
    transform: translateX(calc(-50% - var(--gap) / 2));
  }
}

/* Less motion: a still, centred row of the first copy. */
@media (prefers-reduced-motion: reduce) {
  .marquee {
    -webkit-mask-image: none;
    mask-image: none;
  }
  .marquee-track,
  .marquee-list {
    width: auto;
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 1.5rem;
    animation: none;
  }
  .marquee-list[aria-hidden='true'],
  .marquee-list li[aria-hidden='true'],
  .pause-row {
    display: none;
  }
}
html[data-motion='none'] .marquee {
  -webkit-mask-image: none;
  mask-image: none;
}
html[data-motion='none'] .marquee-track,
html[data-motion='none'] .marquee-list {
  width: auto;
  flex-wrap: wrap;
  justify-content: center;
  row-gap: 1.5rem;
  animation: none;
}
html[data-motion='none'] .marquee-list[aria-hidden='true'],
html[data-motion='none'] .marquee-list li[aria-hidden='true'],
html[data-motion='none'] .pause-row {
  display: none;
}
</style>
