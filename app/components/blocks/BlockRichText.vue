<!-- app/components/blocks/BlockRichText.vue -->
<script setup lang="ts">
import type { RichTextBlock } from '#shared/types/site'

defineProps<{ block: RichTextBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div :class="block.variant === 'wide' ? 'max-w-5xl' : 'mx-auto max-w-3xl'">
      <component
        :is="first ? 'h1' : 'h2'"
        v-if="block.heading"
        class="text-3xl font-bold tracking-tight text-fg sm:text-4xl"
        >{{ block.heading }}</component
      >
      <!-- HTML comes from the CMS rich-text editor (trusted editors only); sanitised server-side from M4. -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="prose-site" v-html="block.html" />
    </div>
  </BlockSection>
</template>
