<!-- app/components/blocks/BlockHero.vue -->
<script setup lang="ts">
import type { HeroBlock } from '#shared/types/site'

defineProps<{ block: HeroBlock; first?: boolean }>()
</script>

<template>
  <BlockHeroSlider v-if="block.variant === 'slider'" :block="block" :first="first" />
  <BlockHeroBanner v-else-if="block.variant === 'banner'" :block="block" :first="first" />
  <BlockSection v-else :settings="block.settings" default-spacing="lg" :first="first">
    <!-- centered -->
    <div v-if="block.variant !== 'split'" class="mx-auto max-w-3xl text-center">
      <span
        v-if="block.eyebrow"
        class="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary"
      >
        {{ block.eyebrow }}
      </span>
      <component
        :is="first ? 'h1' : 'h2'"
        class="heading-hero mt-6 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl lg:text-6xl"
      >
        <HeadingText :text="block.heading" />
      </component>
      <p v-if="block.text" class="lead mt-6 text-lg leading-relaxed text-muted sm:text-xl">{{ block.text }}</p>
      <div
        v-if="block.primaryCta || block.secondaryCta"
        class="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
      >
        <NuxtLink v-if="block.primaryCta" :to="block.primaryCta.to" class="btn btn-primary w-full sm:w-auto">{{
          block.primaryCta.label
        }}</NuxtLink>
        <NuxtLink v-if="block.secondaryCta" :to="block.secondaryCta.to" class="btn btn-secondary w-full sm:w-auto">{{
          block.secondaryCta.label
        }}</NuxtLink>
      </div>
    </div>

    <!-- split: text left, image (or a token-coloured panel) right -->
    <div v-else class="grid items-center gap-12 lg:grid-cols-2">
      <div>
        <p v-if="block.eyebrow" class="eyebrow">{{ block.eyebrow }}</p>
        <component
          :is="first ? 'h1' : 'h2'"
          class="heading-hero mt-3 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl"
        >
          <HeadingText :text="block.heading" />
        </component>
        <p v-if="block.text" class="lead mt-6 text-lg leading-relaxed text-muted">{{ block.text }}</p>
        <div v-if="block.primaryCta || block.secondaryCta" class="mt-8 flex flex-wrap gap-3.5">
          <NuxtLink v-if="block.primaryCta" :to="block.primaryCta.to" class="btn btn-primary">{{
            block.primaryCta.label
          }}</NuxtLink>
          <NuxtLink v-if="block.secondaryCta" :to="block.secondaryCta.to" class="btn btn-secondary">{{
            block.secondaryCta.label
          }}</NuxtLink>
        </div>
      </div>
      <SiteImage
        v-if="block.image"
        :image="block.image"
        sizes="(min-width: 1024px) 50vw, 100vw"
        class="aspect-[4/3] w-full rounded-card object-cover"
      />
      <div v-else class="relative aspect-[4/3] overflow-hidden rounded-card bg-primary" aria-hidden="true">
        <div class="absolute -top-10 -right-10 h-56 w-56 rounded-full bg-accent/60 blur-2xl" />
        <div class="absolute -bottom-12 -left-8 h-64 w-64 rounded-full bg-secondary/40 blur-2xl" />
        <div class="absolute inset-8 rounded-card border border-primary-fg/30" />
      </div>
    </div>
  </BlockSection>
</template>
