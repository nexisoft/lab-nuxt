<!-- app/components/blocks/BlockPosts.vue -->
<!-- The newest posts on any page (all, or one category) as rows, with an optional "All posts" link. -->
<script setup lang="ts">
import type { PostsBlock } from '#shared/types/site'
import { postsInCategory } from '#shared/utils/blog'

const props = defineProps<{ block: PostsBlock; first?: boolean }>()
const { data: posts } = await useFetch('/api/posts', { key: 'posts', default: () => [] })
const rows = computed(() => postsInCategory(posts.value, props.block.category).slice(0, props.block.limit ?? 3))
</script>

<template>
  <BlockSection v-if="rows.length" :settings="block.settings" :first="first">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
      <NuxtLink
        v-if="block.link?.to"
        :to="block.link.to"
        class="tap-target text-sm font-semibold text-primary hover:underline"
      >
        {{ block.link.label }} →
      </NuxtLink>
    </div>
    <div class="mt-10 divide-y divide-border border-y border-border">
      <PostRow v-for="post in rows" :key="post.slug" :post="post" :as="first ? 'h2' : 'h3'" />
    </div>
  </BlockSection>
</template>
