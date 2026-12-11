<!-- app/components/blog/PostRow.vue -->
<!-- One post in a list: category and reading time, the title, one line, the date. Rows are split by
     lines (the list adds them). A post with a cover shows it beside the text. Used on /blog, category pages, related posts and the Posts block. -->
<script setup lang="ts">
import type { PostSummary } from '#shared/types/site'

withDefaults(defineProps<{ post: PostSummary; as?: 'h2' | 'h3' }>(), { as: 'h2' })
</script>

<template>
  <article class="group relative grid gap-2 py-6 sm:grid-cols-12 sm:gap-6">
    <!-- The title says what the post is about, so the picture has no text of its own. -->
    <SiteImage
      v-if="post.cover"
      :image="post.cover"
      alt=""
      sizes="(min-width: 1280px) 290px, (min-width: 640px) 25vw, 100vw"
      loading="lazy"
      class="mb-2 aspect-[2/1] w-full rounded-card border border-border bg-surface object-cover sm:col-span-3 sm:mb-0"
    />
    <p v-else class="text-xs font-semibold tracking-wider text-muted uppercase sm:col-span-3 sm:pt-1.5">
      <span v-if="post.category">{{ post.category.name }} · </span>{{ post.readingMinutes }} min read
    </p>
    <div class="sm:col-span-9">
      <p v-if="post.cover" class="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">
        <span v-if="post.category">{{ post.category.name }} · </span>{{ post.readingMinutes }} min read
      </p>
      <component :is="as" class="font-heading text-xl leading-snug font-semibold text-fg group-hover:text-primary">
        <!-- The link covers the whole row. -->
        <NuxtLink :to="`/blog/${post.slug}`" class="after:absolute after:inset-0">{{ post.title }}</NuxtLink>
      </component>
      <p class="mt-2 text-sm text-muted">{{ post.excerpt }}</p>
      <p class="mt-2 text-xs text-muted">
        <time :datetime="post.publishedAt">{{ formatPostDate(post.publishedAt) }}</time>
        <span v-if="post.author"> · {{ post.author.name }}</span>
      </p>
    </div>
  </article>
</template>
