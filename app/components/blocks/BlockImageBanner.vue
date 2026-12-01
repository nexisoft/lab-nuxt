<!-- app/components/blocks/BlockImageBanner.vue -->
<!-- Promo strip: an image with optional text and link (offers, announcements, events). -->
<script setup lang="ts">
import type { ImageBannerBlock } from '#shared/types/site'

const props = defineProps<{ block: ImageBannerBlock; first?: boolean }>()
const overlay = computed(() => Math.min(80, Math.max(0, props.block.overlay ?? 40)) / 100)
const contained = computed(() => props.block.variant === 'contained')
</script>

<template>
  <BlockSection v-if="contained" :settings="block.settings" default-spacing="sm" :first="first">
    <BlockImageBannerInner :block="block" :overlay="overlay" class="rounded-card" />
  </BlockSection>
  <section v-else :id="block.settings?.anchor" v-reveal="first ? 'none' : (block.settings?.animation ?? 'fade-in')">
    <BlockImageBannerInner :block="block" :overlay="overlay" />
  </section>
</template>
