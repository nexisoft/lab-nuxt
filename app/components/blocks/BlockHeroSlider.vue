<!-- app/components/blocks/BlockHeroSlider.vue -->
<!--
  Hero slider (2–5 slides).
  - Only slide 1 loads immediately (fast first paint); the rest load lazily.
  - Fixed height, so nothing jumps while images load.
  - Autoplay pauses on hover, keyboard focus and hidden tabs; a visible pause button is always
    there (WCAG 2.2.2); no autoplay when the visitor prefers reduced motion.
  - Arrow keys, swipe, dots and prev/next buttons. Hidden slides are inert for screen readers.
  - If every slide is out of its date window, falls back to a single banner.
-->
<script setup lang="ts">
import type { HeroBlock } from '#shared/types/site'

const props = defineProps<{ block: HeroBlock; first?: boolean }>()

const slides = computed(() => (props.block.slides ?? []).slice(0, 5))
const count = computed(() => slides.value.length)
const index = ref(0)
const playing = ref(false) // turned on after mount (never during SSR)
const held = ref(false) // temporary pause: hover or focus inside
const seconds = computed(() => props.block.autoplaySeconds ?? 6)

const height = computed(
  () =>
    ({ medium: 'h-[60svh] min-h-[26rem]', tall: 'h-[80svh] min-h-[30rem]', full: 'h-svh min-h-[32rem]' })[
      props.block.height ?? 'tall'
    ],
)
const overlay = computed(() => Math.min(80, Math.max(0, props.block.overlay ?? 45)) / 100)
const centered = computed(() => (props.block.textPosition ?? 'center') === 'center')

const go = (i: number) => (index.value = (i + count.value) % count.value)
const next = () => go(index.value + 1)
const prev = () => go(index.value - 1)

let timer: ReturnType<typeof setTimeout> | undefined
function schedule() {
  clearTimeout(timer)
  if (playing.value && !held.value && count.value > 1 && seconds.value > 0) {
    timer = setTimeout(next, seconds.value * 1000)
  }
}
watch([index, playing, held], schedule)

const onVisibility = () => (held.value = document.hidden)
onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  playing.value = !reduced && seconds.value > 0 && count.value > 1
  document.addEventListener('visibilitychange', onVisibility)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', onVisibility)
})

// Swipe on touch screens
let startX: number | null = null
const onPointerDown = (e: PointerEvent) => (startX = e.clientX)
function onPointerUp(e: PointerEvent) {
  if (startX === null) return
  const dx = e.clientX - startX
  startX = null
  if (Math.abs(dx) > 50) (dx < 0 ? next : prev)()
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}
</script>

<template>
  <BlockHeroBanner v-if="count === 0" :block="{ ...block, variant: 'banner' }" :first="first" />
  <section
    v-else
    :id="block.settings?.anchor"
    aria-roledescription="carousel"
    :aria-label="block.heading || 'Highlights'"
    class="on-image relative isolate overflow-hidden bg-secondary text-white"
    :class="height"
    @mouseenter="held = true"
    @mouseleave="held = false"
    @focusin="held = true"
    @focusout="held = false"
    @pointerdown="onPointerDown"
    @pointerup="onPointerUp"
    @keydown="onKey"
  >
    <div
      v-for="(slide, i) in slides"
      :key="slide.id"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${i + 1} of ${count}`"
      :aria-hidden="i !== index"
      :inert="i !== index ? true : undefined"
      class="absolute inset-0 flex transition-opacity duration-700 motion-reduce:transition-none"
      :class="i === index ? 'z-10 opacity-100' : 'opacity-0'"
    >
      <SiteImage
        :image="slide.image"
        sizes="100vw"
        class="absolute inset-0 -z-10 h-full w-full object-cover"
        :loading="i === 0 && first ? 'eager' : 'lazy'"
        :fetchpriority="i === 0 && first ? 'high' : undefined"
        draggable="false"
      />
      <div class="absolute inset-0 -z-10 bg-black" :style="{ opacity: overlay }" aria-hidden="true" />
      <div class="container-site flex items-center pt-24 pb-24" :class="centered && 'justify-center text-center'">
        <div class="max-w-3xl">
          <p v-if="slide.eyebrow" class="text-sm font-semibold tracking-widest uppercase opacity-90">
            {{ slide.eyebrow }}
          </p>
          <component
            :is="first && i === 0 ? 'h1' : 'h2'"
            class="heading-hero mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
          >
            <HeadingText :text="slide.heading" />
          </component>
          <p v-if="slide.text" class="mt-6 text-lg leading-relaxed opacity-90 sm:text-xl">{{ slide.text }}</p>
          <NuxtLink v-if="slide.cta" :to="slide.cta.to" class="btn btn-primary mt-9">{{ slide.cta.label }}</NuxtLink>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div v-if="count > 1" class="absolute inset-x-0 bottom-6 z-20">
      <div class="container-site flex items-center justify-center gap-3">
        <button type="button" class="slider-btn" aria-label="Previous slide" @click="prev">&#8249;</button>
        <div class="flex items-center">
          <!-- A 24px button around a small dot: big enough to tap, still a dot to look at. -->
          <button
            v-for="(slide, i) in slides"
            :key="slide.id"
            type="button"
            class="group grid h-6 min-w-6 place-items-center px-1"
            :aria-label="`Show slide ${i + 1}`"
            :aria-current="i === index ? 'true' : undefined"
            @click="go(i)"
          >
            <span
              class="block h-2.5 rounded-full bg-white transition-all"
              :class="i === index ? 'w-7 opacity-100' : 'w-2.5 opacity-50 group-hover:opacity-80'"
            />
          </button>
        </div>
        <button type="button" class="slider-btn" aria-label="Next slide" @click="next">&#8250;</button>
        <button
          v-if="seconds > 0"
          type="button"
          class="slider-btn ml-2"
          :aria-label="playing ? 'Pause slideshow' : 'Play slideshow'"
          @click="playing = !playing"
        >
          <svg v-if="playing" class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <rect x="3" y="2" width="3.5" height="12" rx="1" />
            <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
          </svg>
          <svg v-else class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4 2.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 4 2.5z" />
          </svg>
        </button>
      </div>
    </div>

    <p class="sr-only" :aria-live="playing ? 'off' : 'polite'">Slide {{ index + 1 }} of {{ count }}</p>
  </section>
</template>

<style scoped>
.slider-btn {
  display: inline-flex;
  height: 2.25rem;
  width: 2.25rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  font-size: 1.25rem;
  line-height: 1;
  color: white;
  background: color-mix(in oklab, black 35%, transparent);
  backdrop-filter: blur(4px);
}
@media (pointer: coarse) {
  .slider-btn {
    height: 2.75rem;
    width: 2.75rem;
  }
}
.slider-btn:hover {
  background: color-mix(in oklab, black 55%, transparent);
}
.slider-btn:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}
</style>
