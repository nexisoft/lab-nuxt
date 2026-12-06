<!-- app/components/blocks/BlockHeading.vue -->
<script setup lang="ts">
withDefaults(defineProps<{ eyebrow?: string; heading?: string; text?: string; center?: boolean; as?: 'h1' | 'h2' }>(), {
  eyebrow: undefined,
  heading: undefined,
  text: undefined,
  as: 'h2',
})
</script>

<template>
  <div v-if="heading || eyebrow" class="max-w-2xl" :class="center && 'mx-auto text-center'">
    <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
    <component
      :is="as"
      v-if="heading"
      class="heading-section mt-2 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
      ><HeadingText :text="heading"
    /></component>
    <p v-if="text" class="lead mt-3 text-base text-muted">{{ text }}</p>
  </div>
</template>
