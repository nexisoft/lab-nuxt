<!-- app/components/content/FaqList.vue -->
<!-- Questions that open to show their answer, split by lines. Works without JavaScript (<details>).
     Used by the FAQ block and service pages; the page adds the FAQPage data for Google. -->
<script setup lang="ts">
defineProps<{ items: { q: string; a: string }[] }>()
</script>

<template>
  <div class="divide-y divide-border">
    <!-- The padding is on the question, so the whole row is the tap target. -->
    <details v-for="item in items" :key="item.q" class="group">
      <summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-fg">
        {{ item.q }}
        <span class="text-primary transition group-open:rotate-45" aria-hidden="true">+</span>
      </summary>
      <p class="-mt-2 pb-5 text-sm leading-relaxed text-muted">{{ item.a }}</p>
    </details>
  </div>
</template>
