<!-- app/components/blocks/BlockHeroSlider.vue -->
<!--
  Hero slider (2–5 slides).
  - Only slide 1 loads immediately (fast first paint); the rest load lazily.
  - Fixed height, so nothing jumps while images load.
  - Autoplay pauses on hover, keyboard focus and hidden tabs; a visible pause button is always
    there (WCAG 2.2.2); no autoplay when the visitor prefers reduced motion.
  - Arrow keys, swipe, dots and prev/next buttons. Hidden slides are inert for screen readers.
  - If every slide is out of its date window, falls back to a single banner.
  - Slides with a short name get named buttons instead of dots.
  - "showHeading" keeps the block's heading on screen above every slide (the page's main heading).
  - A slide with a picture for phones shows it above its text below 1024px; wider screens show the
    main image behind the text. Such slides are stacked in one grid cell there, so the banner is as
    tall as its longest slide and nothing jumps.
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

const stacked = computed(() => slides.value.some((s) => s.imageMobile))
const labelled = computed(() => slides.value.some((s) => s.label))
const pinned = computed(() => Boolean(props.block.showHeading && props.block.heading))

// "full" is the screen less the header and a banner above it, so the buttons stay in view. These are
// minimums: a slide with more words than fit makes the banner taller instead of overlapping.
const height = computed(() => {
  const name = props.block.height ?? 'tall'
  return stacked.value
    ? {
        medium: 'lg:min-h-[max(30rem,60svh)]',
        tall: 'lg:min-h-[max(34rem,80svh)]',
        full: 'lg:min-h-[max(34rem,calc(100svh-6.5rem))]',
      }[name]
    : {
        medium: 'min-h-[max(26rem,60svh)]',
        tall: 'min-h-[max(30rem,80svh)]',
        full: 'min-h-[max(32rem,calc(100svh-6.5rem))]',
      }[name]
})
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
    class="on-image relative isolate grid grid-cols-1 grid-rows-[auto_1fr] overflow-hidden bg-secondary text-white"
    :class="height"
    @mouseenter="held = true"
    @mouseleave="held = false"
    @focusin="held = true"
    @focusout="held = false"
    @pointerdown="onPointerDown"
    @pointerup="onPointerUp"
    @keydown="onKey"
  >
    <!-- Stays put while the slides change. -->
    <div v-if="pinned" class="z-20" :class="stacked ? 'lg:absolute lg:inset-x-0 lg:top-8' : 'absolute inset-x-0 top-8'">
      <div class="container-site pt-5 pb-4 lg:py-0" :class="centered && 'text-center'">
        <component :is="first ? 'h1' : 'p'" class="pinned text-sm font-semibold tracking-widest uppercase">
          {{ block.heading }}
        </component>
      </div>
    </div>

    <div
      v-for="(slide, i) in slides"
      :key="slide.id"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${i + 1} of ${count}`"
      :aria-hidden="i !== index"
      :inert="i !== index ? true : undefined"
      class="relative flex transition-opacity duration-700 [grid-area:2/1] motion-reduce:transition-none"
      :class="[i === index ? 'z-10 opacity-100' : 'opacity-0', stacked && 'flex-col lg:flex-row']"
    >
      <picture v-if="slide.imageMobile" class="block w-full lg:contents">
        <source media="(min-width: 1024px)" :srcset="slide.image.srcset || slide.image.src" sizes="100vw" />
        <img
          :src="slide.imageMobile.src"
          :srcset="slide.imageMobile.srcset"
          :sizes="slide.imageMobile.srcset ? '100vw' : undefined"
          :alt="slide.imageMobile.alt"
          decoding="async"
          class="aspect-[4/3] max-h-[55svh] w-full object-cover lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:h-full lg:max-h-none"
          :loading="i === 0 && first ? 'eager' : 'lazy'"
          :fetchpriority="i === 0 && first ? 'high' : undefined"
          draggable="false"
        />
      </picture>
      <SiteImage
        v-else
        :image="slide.image"
        sizes="100vw"
        class="absolute inset-0 -z-10 h-full w-full object-cover"
        :loading="i === 0 && first ? 'eager' : 'lazy'"
        :fetchpriority="i === 0 && first ? 'high' : undefined"
        draggable="false"
      />
      <div class="absolute inset-0 -z-10 bg-black" :style="{ opacity: overlay }" aria-hidden="true" />
      <div
        class="slide-body container-site flex"
        :class="[
          // Named buttons take two rows on a phone.
          labelled ? 'pb-32 sm:pb-24' : 'pb-24',
          centered && 'justify-center text-center',
          slide.imageMobile ? 'items-start pt-6 lg:items-center lg:pt-24' : 'items-center pt-24',
        ]"
      >
        <div class="max-w-3xl" :class="!centered && slide.imageMobile && 'lg:max-w-[46%]'">
          <p v-if="slide.eyebrow" class="text-sm font-semibold tracking-widest uppercase opacity-90">
            {{ slide.eyebrow }}
          </p>
          <component
            :is="first && i === 0 && !pinned ? 'h1' : 'h2'"
            class="heading-hero mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            :class="!centered && slide.imageMobile && 'is-beside'"
          >
            <HeadingText :text="slide.heading" />
          </component>
          <p v-if="slide.text" class="slide-text mt-6 text-lg leading-relaxed opacity-90 sm:text-xl">
            {{ slide.text }}
          </p>
          <NuxtLink v-if="slide.cta" :to="slide.cta.to" class="btn btn-primary mt-9">{{ slide.cta.label }}</NuxtLink>
        </div>
      </div>
    </div>

    <!-- Controls -->
    <div v-if="count > 1" class="absolute inset-x-0 bottom-6 z-20">
      <div class="container-site flex items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          class="slider-btn"
          :class="labelled && '!hidden sm:!inline-flex'"
          aria-label="Previous slide"
          @click="prev"
        >
          &#8249;
        </button>
        <div class="flex flex-wrap items-center justify-center" :class="labelled && 'gap-1.5 sm:gap-2'">
          <template v-for="(slide, i) in slides" :key="slide.id">
            <button
              v-if="labelled"
              type="button"
              class="slider-tab"
              :aria-current="i === index ? 'true' : undefined"
              @click="go(i)"
            >
              {{ slide.label || i + 1 }}
            </button>
            <!-- A 24px button around a small dot: big enough to tap, still a dot to look at. -->
            <button
              v-else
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
          </template>
        </div>
        <button
          type="button"
          class="slider-btn"
          :class="labelled && '!hidden sm:!inline-flex'"
          aria-label="Next slide"
          @click="next"
        >
          &#8250;
        </button>
        <button
          v-if="seconds > 0"
          type="button"
          class="slider-btn shrink-0 sm:ml-2"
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
.pinned {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.text-center .pinned {
  justify-content: center;
}
/* Short laptop screens: tighter spacing, so the words and the buttons fit without scrolling. */
@media (min-width: 1024px) and (max-height: 760px) {
  .slide-body {
    padding-top: 4.75rem;
    padding-bottom: 5.5rem;
  }
  .slide-body .slide-text {
    margin-top: 1rem;
    font-size: 1.0625rem;
  }
  .slide-body .btn {
    margin-top: 1.5rem;
  }
}

/* A short line in the brand's accent before the heading that stays. */
.pinned::before {
  content: '';
  flex: none;
  width: 2rem;
  height: 2px;
  background: var(--ds-accent);
}
.slider-tab {
  min-height: 2.25rem;
  padding: 0 0.85rem;
  border-radius: 9999px;
  border: 1px solid rgb(255 255 255 / 0.45);
  background: color-mix(in oklab, black 40%, transparent);
  font-size: 0.875rem;
  font-weight: 600;
  color: white;
  backdrop-filter: blur(4px);
}
.slider-tab[aria-current] {
  border-color: white;
  background: white;
  color: black;
}
.slider-tab:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}
@media (pointer: coarse) {
  .slider-tab {
    min-height: 2.75rem;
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
