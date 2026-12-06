<!-- app/components/content/ContentSection.vue -->
<!-- A titled part of a long page (case study, service): the heading on the left on wide screens,
     the content on the right. Pass `html` for trusted CMS HTML, or use the slot. -->
<script setup lang="ts">
defineProps<{ title: string; html?: string }>()
</script>

<template>
  <section class="grid grid-cols-1 gap-4 lg:grid-cols-12">
    <h2 class="font-heading text-2xl font-semibold text-fg lg:col-span-4">{{ title }}</h2>
    <!-- eslint-disable-next-line vue/no-v-html -- trusted HTML from the CMS editor -->
    <div v-if="html" class="prose-site lg:col-span-8 [&>*:first-child]:mt-0" v-html="html" />
    <div v-else class="lg:col-span-8">
      <slot />
    </div>
  </section>
</template>
