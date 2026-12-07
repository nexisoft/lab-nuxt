<!-- app/components/blocks/BlockTeam.vue -->
<!-- People: a photo (or initials), name, role and a short bio. With photos, each person is a
     portrait beside their text; "duotone" tints the photos in the brand colour. -->
<script setup lang="ts">
import type { TeamBlock } from '#shared/types/site'

const props = defineProps<{ block: TeamBlock; first?: boolean }>()
const withPhotos = computed(() => props.block.items.some((m) => m.photo))
const cols = computed(() => (props.block.items.length <= 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'))
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
    <ul class="mt-10 grid grid-cols-1 gap-6" :class="cols">
      <li v-for="m in block.items" :key="m.name" :class="withPhotos ? 'flex gap-5' : 'card p-6'">
        <template v-if="withPhotos">
          <div
            class="photo aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-card bg-surface sm:w-32"
            :class="block.duotone && 'duotone'"
          >
            <SiteImage
              v-if="m.photo"
              :image="m.photo"
              sizes="128px"
              class="h-full w-full object-cover"
              loading="lazy"
            />
            <span
              v-else
              class="flex h-full items-center justify-center text-xl font-bold text-muted"
              aria-hidden="true"
              >{{ m.initials }}</span
            >
          </div>
          <div class="min-w-0 pt-1">
            <h3 class="text-lg font-semibold text-fg">{{ m.name }}</h3>
            <p class="text-sm font-medium text-primary">{{ m.role }}</p>
            <p v-if="m.bio" class="mt-3 text-sm leading-relaxed text-muted">{{ m.bio }}</p>
          </div>
        </template>
        <template v-else>
          <div
            class="flex h-12 w-12 items-center justify-center rounded-btn bg-primary text-sm font-bold text-primary-fg"
            aria-hidden="true"
          >
            {{ m.initials }}
          </div>
          <h3 class="mt-4 text-lg font-semibold text-fg">{{ m.name }}</h3>
          <p class="text-xs font-medium text-primary">{{ m.role }}</p>
          <p v-if="m.bio" class="mt-3 text-sm leading-relaxed text-muted">{{ m.bio }}</p>
        </template>
      </li>
    </ul>
  </BlockSection>
</template>

<style scoped>
/* Brand-colour duotone: the photo's light and shade over the main colour. */
.duotone {
  background: var(--ds-primary);
}
.duotone :deep(img) {
  filter: grayscale(1) contrast(1.1);
  mix-blend-mode: luminosity;
  opacity: 0.92;
}
</style>
