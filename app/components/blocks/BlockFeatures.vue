<!-- app/components/blocks/BlockFeatures.vue -->
<script setup lang="ts">
import type { FeaturesBlock } from '#shared/types/site'

const props = defineProps<{ block: FeaturesBlock; first?: boolean }>()
const cols = computed(
  () =>
    ({ 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' })[
      props.block.columns ?? 3
    ],
)
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" />
    <div class="mt-12 grid grid-cols-1 gap-6" :class="cols">
      <article
        v-for="item in block.items"
        :key="item.title"
        class="flex flex-col"
        :class="
          block.variant === 'minimal'
            ? 'border-t-2 border-primary pt-5'
            : 'card p-6 transition hover:border-primary/50 hover:shadow-md'
        "
      >
        <span v-if="item.tag" class="w-fit rounded-btn bg-surface px-2.5 py-1 text-xs font-medium text-muted">{{
          item.tag
        }}</span>
        <h3 class="text-lg font-semibold text-fg" :class="item.tag && 'mt-4'">{{ item.title }}</h3>
        <p v-if="item.meta" class="mt-1 text-sm font-semibold text-primary">{{ item.meta }}</p>
        <p class="mt-2 text-sm leading-relaxed text-muted">{{ item.text }}</p>
        <ul v-if="item.bullets?.length" class="mt-4 space-y-1.5 text-sm text-muted">
          <li v-for="b in item.bullets" :key="b" class="flex gap-2"><span class="text-primary">✓</span>{{ b }}</li>
        </ul>
        <NuxtLink
          v-if="item.link"
          :to="item.link.to"
          class="mt-auto pt-6 text-sm font-semibold text-primary hover:underline"
        >
          {{ item.link.label }} &rarr;
        </NuxtLink>
      </article>
    </div>
  </BlockSection>
</template>
