<!-- app/components/blocks/BlockImageBannerInner.vue -->
<script setup lang="ts">
import type { ImageBannerBlock } from '#shared/types/site'

defineProps<{ block: ImageBannerBlock; overlay: number }>()
</script>

<template>
  <component
    :is="block.link ? resolveComponent('NuxtLink') : 'div'"
    :to="block.link?.to"
    class="on-image group relative isolate flex min-h-64 items-center overflow-hidden text-white"
  >
    <SiteImage
      :image="block.image"
      sizes="100vw"
      loading="lazy"
      class="absolute inset-0 -z-10 h-full w-full object-cover transition duration-700 group-hover:scale-105 motion-reduce:transition-none"
    />
    <div class="absolute inset-0 -z-10 bg-black" :style="{ opacity: overlay }" aria-hidden="true" />
    <div v-if="block.heading || block.text" class="container-site py-12">
      <h2 v-if="block.heading" class="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
        <HeadingText :text="block.heading" />
      </h2>
      <p v-if="block.text" class="mt-3 max-w-xl text-base opacity-90 sm:text-lg">{{ block.text }}</p>
      <span v-if="block.link" class="mt-6 inline-flex items-center gap-1 font-semibold underline underline-offset-4"
        >{{ block.link.label }} &rarr;</span
      >
    </div>
  </component>
</template>
