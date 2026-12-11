<!-- app/components/blocks/BlockHero.vue -->
<!-- Hero layouts: centred text; text beside an image; full-width image (BlockHeroBanner); slider
     (BlockHeroSlider); "mark": large text beside the brand mark, which draws itself (SiteMark). -->
<script setup lang="ts">
import type { HeroBlock } from '#shared/types/site'

defineProps<{ block: HeroBlock; first?: boolean }>()
const { brand } = useSite()
</script>

<template>
  <BlockHeroSlider v-if="block.variant === 'slider'" :block="block" :first="first" />
  <BlockHeroBanner v-else-if="block.variant === 'banner'" :block="block" :first="first" />
  <BlockSection v-else :settings="block.settings" default-spacing="lg" :first="first">
    <!-- mark: the brand mark above the text on phones, beside it on wide screens -->
    <div
      v-if="block.variant === 'mark'"
      class="hero-mark grid items-center gap-10"
      :class="brand.mark && 'lg:grid-cols-[1.35fr_0.65fr] lg:gap-16'"
    >
      <SiteMark v-if="brand.mark" draw class="w-[150px] lg:order-2 lg:mx-auto lg:w-full lg:max-w-[420px]" />
      <div class="max-w-4xl">
        <p v-if="block.eyebrow" class="eyebrow">{{ block.eyebrow }}</p>
        <component
          :is="first ? 'h1' : 'h2'"
          class="heading-hero mt-5 text-5xl leading-none font-extrabold tracking-tight text-fg sm:text-6xl lg:text-7xl"
        >
          <HeadingText :text="block.heading" />
        </component>
        <p v-if="block.text" class="lead mt-6 text-lg leading-relaxed text-muted sm:text-xl">{{ block.text }}</p>
        <div v-if="block.primaryCta || block.secondaryCta" class="mt-9 flex flex-wrap gap-3">
          <NuxtLink v-if="block.primaryCta" :to="block.primaryCta.to" class="btn btn-primary">{{
            block.primaryCta.label
          }}</NuxtLink>
          <NuxtLink v-if="block.secondaryCta" :to="block.secondaryCta.to" class="btn btn-secondary">{{
            block.secondaryCta.label
          }}</NuxtLink>
        </div>
      </div>
    </div>

    <!-- centered -->
    <div v-else-if="block.variant !== 'split'" class="mx-auto max-w-3xl text-center">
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
    <div v-else class="hero-split grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
      <div>
        <p v-if="block.eyebrow" class="eyebrow">{{ block.eyebrow }}</p>
        <component
          :is="first ? 'h1' : 'h2'"
          class="heading-hero is-beside mt-3 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl"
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
        :fetchpriority="first ? 'high' : undefined"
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

<style scoped>
/* The starred words get a soft highlighter line under them. */
.hero-mark :deep(h1 em),
.hero-mark :deep(h2 em),
.hero-split :deep(h1 em),
.hero-split :deep(h2 em) {
  background: linear-gradient(transparent 82%, color-mix(in oklab, var(--ds-accent) 22%, transparent) 82%);
}
</style>
