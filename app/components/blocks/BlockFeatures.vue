<!-- app/components/blocks/BlockFeatures.vue -->
<!-- A grid of items. "cards": boxed; "minimal": under a line in the brand colour; "letters": each
     item's first letter large above it (values that spell a word, e.g. PEACE); "steps": numbered,
     in order. -->
<script setup lang="ts">
import type { FeaturesBlock } from '#shared/types/site'

const props = defineProps<{ block: FeaturesBlock; first?: boolean }>()
const cols = computed(
  () =>
    ({
      2: 'sm:grid-cols-2',
      3: 'sm:grid-cols-2 lg:grid-cols-3',
      4: 'sm:grid-cols-2 lg:grid-cols-4',
      5: 'sm:grid-cols-2 lg:grid-cols-5',
    })[props.block.columns ?? 3],
)
const numbered = computed(() => props.block.variant === 'steps')
const lined = computed(() => props.block.variant !== 'cards' && props.block.variant !== undefined)
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
    <component :is="numbered ? 'ol' : 'div'" class="mt-12 grid grid-cols-1 gap-6" :class="cols">
      <component
        :is="numbered ? 'li' : 'article'"
        v-for="(item, i) in block.items"
        :key="item.title"
        class="flex flex-col"
        :class="
          lined ? 'border-t-2 border-primary pt-5' : 'card p-6 transition hover:border-primary/50 hover:shadow-md'
        "
      >
        <SiteImage
          v-if="item.image && !lined"
          :image="item.image"
          alt=""
          sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
          loading="lazy"
          class="-mx-6 -mt-6 mb-5 aspect-[16/10] w-[calc(100%+3rem)] max-w-none rounded-t-card object-cover"
        />
        <span v-if="block.variant === 'letters'" aria-hidden="true" class="letter font-heading text-primary">
          {{ item.title.trim().charAt(0) }}
        </span>
        <span v-if="numbered" class="text-sm font-semibold text-primary">{{ String(i + 1).padStart(2, '0') }}</span>
        <span
          v-if="item.tag && !numbered"
          class="w-fit rounded-btn bg-surface px-2.5 py-1 text-xs font-medium text-muted"
          >{{ item.tag }}</span
        >
        <h3 class="text-lg font-semibold text-fg" :class="numbered ? 'mt-1' : item.tag ? 'mt-4' : ''">
          {{ item.title }}
        </h3>
        <p v-if="item.meta" class="mt-1 text-sm font-semibold text-primary">{{ item.meta }}</p>
        <p class="mt-2 text-sm leading-relaxed text-muted">{{ item.text }}</p>
        <ul v-if="item.bullets?.length" class="mt-4 space-y-1.5 text-sm text-muted">
          <li v-for="b in item.bullets" :key="b" class="flex gap-2"><span class="text-primary">✓</span>{{ b }}</li>
        </ul>
        <ul v-if="item.links?.length" class="mt-4 text-sm">
          <li v-for="l in item.links" :key="l.to" class="border-t border-border">
            <NuxtLink :to="l.to" class="tap-target flex justify-between gap-3 py-2 text-fg hover:text-primary">
              {{ l.label }} <span aria-hidden="true" class="text-muted">→</span>
            </NuxtLink>
          </li>
        </ul>
        <NuxtLink
          v-if="item.link"
          :to="item.link.to"
          class="mt-auto pt-6 text-sm font-semibold text-primary hover:underline"
        >
          {{ item.link.label }} &rarr;
        </NuxtLink>
      </component>
    </component>
  </BlockSection>
</template>

<style scoped>
.letter {
  font-size: clamp(3rem, 6vw, 4.5rem);
  line-height: 1;
  margin-bottom: 0.75rem;
}
</style>
