<!-- app/components/blog/BlogCategories.vue -->
<!-- "All posts" plus one link per category that has posts. Plain links, so they work before the page
     loads its scripts and each category has its own address for Google. -->
<script setup lang="ts">
import type { PostCategory } from '#shared/types/site'

defineProps<{ categories: PostCategory[]; current?: string }>()
const chip = 'rounded-full border px-4 py-1.5 text-sm transition-colors'
const on = 'border-primary bg-primary text-primary-fg'
const off = 'border-border text-fg hover:border-primary hover:text-primary'
</script>

<template>
  <nav v-if="categories.length" aria-label="Blog categories">
    <ul class="flex flex-wrap gap-2">
      <li>
        <NuxtLink to="/blog" :class="[chip, current ? off : on]" :aria-current="current ? undefined : 'page'">
          All posts
        </NuxtLink>
      </li>
      <li v-for="c in categories" :key="c.slug">
        <NuxtLink
          :to="`/blog/category/${c.slug}`"
          :class="[chip, current === c.slug ? on : off]"
          :aria-current="current === c.slug ? 'page' : undefined"
        >
          {{ c.name }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
