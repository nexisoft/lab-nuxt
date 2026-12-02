<!-- app/components/blocks/BlockNewsletter.vue -->
<script setup lang="ts">
import type { NewsletterBlock } from '#shared/types/site'

const props = defineProps<{ block: NewsletterBlock; first?: boolean }>()
const banner = computed(() => props.block.variant !== 'inline')
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div
      class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
      :class="banner ? 'on-primary rounded-card bg-primary px-6 py-10 text-primary-fg sm:px-12' : ''"
    >
      <div class="max-w-xl">
        <p v-if="block.eyebrow" class="eyebrow" :class="banner && '!text-primary-fg opacity-80'">{{ block.eyebrow }}</p>
        <h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl" :class="!banner && 'text-fg'">
          {{ block.heading }}
        </h2>
        <p v-if="block.text" class="mt-2" :class="banner ? 'opacity-90' : 'text-muted'">{{ block.text }}</p>
      </div>
      <div class="w-full lg:max-w-md">
        <NewsletterSignup :button-label="block.buttonLabel" :on-primary="banner" />
      </div>
    </div>
  </BlockSection>
</template>
