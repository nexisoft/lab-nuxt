<!-- app/components/site/SiteImage.vue -->
<!-- An image from the CMS with its smaller sizes (srcset), so phones download a small file, and its
     width and height, so the page does not jump while it loads. Other attributes (class, loading,
     fetchpriority) pass through to the <img>. `sizes` says how wide it is shown, e.g. "50vw". -->
<script setup lang="ts">
import type { Image } from '#shared/types/site'

withDefaults(defineProps<{ image: Image; sizes?: string; alt?: string }>(), { sizes: '100vw', alt: undefined })
</script>

<template>
  <img
    :src="image.src"
    :srcset="image.srcset"
    :sizes="image.srcset ? sizes : undefined"
    :width="image.width"
    :height="image.height"
    :alt="alt ?? image.alt"
    decoding="async"
  />
</template>
