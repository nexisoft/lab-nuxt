<!-- app/components/blocks/BlockServices.vue -->
<!-- Services on any page, linking to their own pages. "rows": hairline rows under group headings;
     "cards": a grid. With a group picked, only that group's services are shown. -->
<script setup lang="ts">
import type { ServicesBlock } from '#shared/types/site'
import { groupServices } from '#shared/utils/services'

const props = defineProps<{ block: ServicesBlock; first?: boolean }>()
const { data: list } = await useFetch('/api/services', { key: 'services', default: () => [] })

const groups = computed(() => {
  const only = props.block.category
  return groupServices(only ? list.value.filter((s) => s.category === only) : list.value)
})
// One group (or none named): no group headings needed.
const showGroupHeadings = computed(() => groups.value.length > 1)
</script>

<template>
  <BlockSection v-if="groups.length" :settings="block.settings" :first="first">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
      <NuxtLink v-if="block.link?.to" :to="block.link.to" class="text-sm font-semibold text-primary hover:underline">
        {{ block.link.label }} →
      </NuxtLink>
    </div>

    <div class="mt-10 grid gap-12">
      <div v-for="g in groups" :key="g.category">
        <component :is="first ? 'h2' : 'h3'" v-if="showGroupHeadings && g.category" class="eyebrow mb-4">
          {{ g.category }}
        </component>

        <ul v-if="block.variant === 'cards'" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="s in g.services" :key="s.slug">
            <NuxtLink
              :to="`/services/${s.slug}`"
              class="group flex h-full flex-col rounded-card border border-border bg-bg p-6 transition hover:border-primary hover:shadow-lg"
            >
              <span class="font-heading text-xl font-semibold text-fg group-hover:text-primary">{{ s.title }}</span>
              <span class="mt-2 flex-1 text-sm text-muted">{{ s.summary }}</span>
              <span v-if="s.price" class="mt-4 text-sm font-semibold text-fg">{{ s.price }}</span>
            </NuxtLink>
          </li>
        </ul>

        <ul v-else class="divide-y divide-border border-y border-border">
          <li v-for="s in g.services" :key="s.slug">
            <NuxtLink
              :to="`/services/${s.slug}`"
              class="group grid gap-1 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <span class="font-heading text-xl font-semibold text-fg group-hover:text-primary sm:col-span-4">
                {{ s.title }}
              </span>
              <span class="text-sm text-muted sm:col-span-6">{{ s.summary }}</span>
              <span class="flex items-baseline justify-between gap-4 text-sm sm:col-span-2 sm:justify-end">
                <span v-if="s.price" class="font-semibold text-fg">{{ s.price }}</span>
                <span aria-hidden="true" class="ml-auto text-primary transition-transform group-hover:translate-x-1"
                  >→</span
                >
              </span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </BlockSection>
</template>
