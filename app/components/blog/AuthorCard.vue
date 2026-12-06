<!-- app/components/blog/AuthorCard.vue -->
<!-- Who wrote the post: photo (or initials), name, role, a short bio and a profile link. -->
<script setup lang="ts">
import type { PostAuthor } from '#shared/types/site'

const props = defineProps<{ author: PostAuthor }>()
const initials = computed(() =>
  props.author.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <aside class="flex gap-5 rounded-card border border-border p-6" aria-label="About the author">
    <SiteImage
      v-if="author.photo"
      :image="author.photo"
      :alt="author.photo.alt || author.name"
      sizes="64px"
      loading="lazy"
      class="size-16 shrink-0 rounded-full object-cover"
    />
    <span
      v-else
      class="grid size-16 shrink-0 place-items-center rounded-full bg-primary/10 font-heading text-lg font-semibold text-primary"
      aria-hidden="true"
      >{{ initials }}</span
    >
    <div>
      <p class="font-semibold text-fg">{{ author.name }}</p>
      <p v-if="author.role" class="text-sm text-muted">{{ author.role }}</p>
      <p v-if="author.bio" class="mt-2 text-sm text-fg">{{ author.bio }}</p>
      <a
        v-if="author.url"
        :href="author.url"
        target="_blank"
        rel="noopener"
        class="mt-2 inline-block text-sm font-medium text-primary hover:underline"
        >Profile →</a
      >
    </div>
  </aside>
</template>
