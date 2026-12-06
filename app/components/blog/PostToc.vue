<!-- app/components/blog/PostToc.vue -->
<!-- "On this page": links to the post's headings (ids added on the server by preparePostHtml). -->
<script setup lang="ts">
import type { TocItem } from '#shared/types/site'

defineProps<{ items: TocItem[] }>()
</script>

<template>
  <nav aria-labelledby="toc-heading" class="text-sm">
    <p id="toc-heading" class="eyebrow">On this page</p>
    <ol class="mt-3 grid gap-2 border-l border-border">
      <li v-for="item in items" :key="item.id" :class="item.level === 3 ? 'pl-7' : 'pl-4'">
        <a
          :href="`#${item.id}`"
          class="-ml-px block border-l border-transparent text-muted hover:border-primary hover:text-primary"
        >
          {{ item.text }}
        </a>
      </li>
    </ol>
  </nav>
</template>
