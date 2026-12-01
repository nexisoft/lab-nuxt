<!-- app/components/blocks/BlockCountdown.vue -->
<!--
  Countdown to a date. The server renders the time left when the page was built; the browser
  then ticks every second. The numbers are allowed to differ between the two (data-allow-mismatch),
  because a few seconds always pass between rendering and hydration.
-->
<script setup lang="ts">
import type { CountdownBlock } from '#shared/types/site'

const props = defineProps<{ block: CountdownBlock; first?: boolean }>()

const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const left = computed(() => timeLeft(props.block.target, now.value))
watch(
  () => left.value.done,
  (done) => done && clearInterval(timer),
)

const units = computed(() => [
  { label: 'Days', value: left.value.days },
  { label: 'Hours', value: left.value.hours },
  { label: 'Minutes', value: left.value.minutes },
  { label: 'Seconds', value: left.value.seconds },
])
const pad = (n: number) => String(n).padStart(2, '0')
const banner = computed(() => props.block.variant !== 'inline')
</script>

<template>
  <BlockSection v-if="!(left.done && block.hideWhenEnded)" :settings="block.settings" :first="first">
    <div
      class="flex flex-col items-center gap-8 text-center"
      :class="banner && 'on-primary rounded-card bg-primary px-6 py-12 text-primary-fg sm:px-12'"
    >
      <div class="max-w-2xl">
        <p v-if="block.eyebrow" class="eyebrow" :class="banner && '!text-primary-fg opacity-80'">{{ block.eyebrow }}</p>
        <h2 class="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" :class="!banner && 'text-fg'">
          {{ block.heading }}
        </h2>
        <p v-if="block.text" class="mt-3" :class="banner ? 'opacity-90' : 'text-muted'">{{ block.text }}</p>
      </div>

      <p v-if="left.done" class="text-xl font-semibold" data-allow-mismatch>
        {{ block.endedText || 'The wait is over!' }}
      </p>
      <!-- role="timer" + aria-live off: screen readers can read it, without an announcement every second. -->
      <div v-else role="timer" aria-live="off" class="grid grid-cols-4 gap-3 sm:gap-5" data-allow-mismatch>
        <div
          v-for="unit in units"
          :key="unit.label"
          class="min-w-16 rounded-card px-3 py-4 sm:min-w-24 sm:px-5"
          :class="banner ? 'bg-primary-fg/10' : 'border border-border bg-surface'"
        >
          <span class="block font-heading text-3xl font-bold tabular-nums sm:text-5xl" :class="!banner && 'text-fg'">
            {{ pad(unit.value) }}
          </span>
          <span class="mt-1 block text-xs font-medium uppercase tracking-wider opacity-75">{{ unit.label }}</span>
        </div>
      </div>

      <NuxtLink v-if="block.cta" :to="block.cta.to" class="btn btn-primary">{{ block.cta.label }}</NuxtLink>
    </div>
  </BlockSection>
</template>
