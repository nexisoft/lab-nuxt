<!-- app/components/blocks/BlockCaseStudies.vue -->
<!-- Case study cards on any page: the featured ones (or the newest), with an optional "All work" link. -->
<script setup lang="ts">
import type { CaseStudiesBlock } from '#shared/types/site'
import { pickCaseStudies } from '#shared/utils/caseStudies'

const props = defineProps<{ block: CaseStudiesBlock; first?: boolean }>()
const { data: list } = await useFetch('/api/work', { key: 'work', default: () => [] })
const cards = computed(() => pickCaseStudies(list.value, props.block.show, props.block.limit ?? 3))
</script>

<template>
  <BlockSection v-if="cards.length" :settings="block.settings" :first="first">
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
    <div class="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      <WorkCard v-for="cs in cards" :key="cs.slug" :case-study="cs" />
    </div>
  </BlockSection>
</template>
