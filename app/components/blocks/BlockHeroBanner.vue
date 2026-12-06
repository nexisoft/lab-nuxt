<!-- app/components/blocks/BlockHeroBanner.vue -->
<!-- Full-width image with text on top. The editor picks text position, overlay and height. -->
<script setup lang="ts">
import type { HeroBlock } from '#shared/types/site'

const props = defineProps<{ block: HeroBlock; first?: boolean }>()
const height = computed(
  () => ({ medium: 'min-h-[60svh]', tall: 'min-h-[80svh]', full: 'min-h-svh' })[props.block.height ?? 'tall'],
)
const overlay = computed(() => Math.min(80, Math.max(0, props.block.overlay ?? 45)) / 100)
const centered = computed(() => (props.block.textPosition ?? 'center') === 'center')
</script>

<template>
  <section :id="block.settings?.anchor" class="on-image relative isolate flex overflow-hidden" :class="height">
    <SiteImage
      v-if="block.image"
      :image="block.image"
      sizes="100vw"
      class="absolute inset-0 -z-10 h-full w-full object-cover"
      :loading="first ? 'eager' : 'lazy'"
      :fetchpriority="first ? 'high' : undefined"
    />
    <div v-else class="absolute inset-0 -z-10 bg-secondary" aria-hidden="true" />
    <div class="absolute inset-0 -z-10 bg-black" :style="{ opacity: overlay }" aria-hidden="true" />

    <div class="container-site flex items-center pt-24 pb-16" :class="centered && 'justify-center text-center'">
      <div class="max-w-3xl text-white">
        <p v-if="block.eyebrow" class="text-sm font-semibold tracking-widest uppercase opacity-90">
          {{ block.eyebrow }}
        </p>
        <component
          :is="first ? 'h1' : 'h2'"
          class="heading-hero mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
        >
          <HeadingText :text="block.heading" />
        </component>
        <p v-if="block.text" class="mt-6 text-lg leading-relaxed opacity-90 sm:text-xl">{{ block.text }}</p>
        <div
          v-if="block.primaryCta || block.secondaryCta"
          class="mt-9 flex flex-wrap gap-3.5"
          :class="centered && 'justify-center'"
        >
          <NuxtLink v-if="block.primaryCta" :to="block.primaryCta.to" class="btn btn-primary">{{
            block.primaryCta.label
          }}</NuxtLink>
          <NuxtLink
            v-if="block.secondaryCta"
            :to="block.secondaryCta.to"
            class="btn border-white/60 text-white hover:bg-white/10"
            >{{ block.secondaryCta.label }}</NuxtLink
          >
        </div>
      </div>
    </div>
  </section>
</template>
