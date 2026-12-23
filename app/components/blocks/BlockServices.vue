<!-- app/components/blocks/BlockServices.vue -->
<!-- Services on any page, linking to their own pages. "rows": hairline rows under group headings;
     "cards": a grid; "tabs": one group at a time, a line about the group beside its services
     (ARIA tabs; without scripts the first group shows), and the picture of the first service in
     the group that has one. With a group picked, only that group's
     services are shown. -->
<script setup lang="ts">
import type { ServicesBlock, ServiceSummary } from '#shared/types/site'
import { groupAnchor, groupServices } from '#shared/utils/services'

const props = defineProps<{ block: ServicesBlock; first?: boolean }>()
const { data: list } = await useFetch('/api/services', { key: 'services', default: () => [] })

const groups = computed(() => {
  const only = props.block.category
  return groupServices(only ? list.value.filter((s) => s.category === only) : list.value)
})
// One group (or none named): no group headings needed.
const showGroupHeadings = computed(() => groups.value.length > 1)

// Tabs layout
const uid = useId()
const { active, tablist, select, onKey } = useTabs(() => groups.value.length)
// The line beside a group's services: the one written for it, else the group's name.
const lineFor = (group: string) => props.block.groupLines?.find((l) => l.group === group)?.text || group
const coverFor = (services: ServiceSummary[]) => services.find((s) => s.cover)?.cover

// "/services#audit-assurance" opens that group's tab. (Without tabs the browser scrolls there.)
const route = useRoute()
const root = useTemplateRef<HTMLElement>('root')
function openFromAddress() {
  if (props.block.variant !== 'tabs' || !route.hash) return
  const i = groups.value.findIndex((g) => `#${groupAnchor(g.category)}` === route.hash)
  if (i < 0) return
  select(i)
  nextTick(() => root.value?.scrollIntoView())
}
onMounted(openFromAddress)
watch(() => route.hash, openFromAddress)
</script>

<template>
  <BlockSection v-if="groups.length" :settings="block.settings" :first="first">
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

    <div v-if="block.variant === 'tabs'" ref="root" class="mt-10 scroll-mt-28">
      <div
        v-if="groups.length > 1"
        ref="tablist"
        role="tablist"
        :aria-label="block.heading"
        class="mb-8 flex flex-wrap gap-2"
        @keydown="onKey"
      >
        <button
          v-for="(g, i) in groups"
          :id="`${uid}-tab-${i}`"
          :key="g.category"
          type="button"
          role="tab"
          :aria-selected="i === active"
          :aria-controls="`${uid}-panel-${i}`"
          :tabindex="i === active ? 0 : -1"
          class="min-h-11 rounded-full border px-4 text-sm font-medium transition-colors"
          :class="
            i === active
              ? 'border-primary bg-primary text-primary-fg'
              : 'border-border bg-bg text-fg hover:border-primary'
          "
          @click="select(i)"
        >
          {{ g.category || 'Other services' }}
        </button>
      </div>
      <div
        v-for="(g, i) in groups"
        v-show="i === active"
        :id="`${uid}-panel-${i}`"
        :key="g.category"
        :role="groups.length > 1 ? 'tabpanel' : undefined"
        :aria-labelledby="groups.length > 1 ? `${uid}-tab-${i}` : undefined"
        class="svc-panel grid gap-x-16 gap-y-6 border-t border-border pt-8"
        :class="(lineFor(g.category) || coverFor(g.services)) && 'lg:grid-cols-2'"
      >
        <div v-if="lineFor(g.category) || coverFor(g.services)" class="grid content-start gap-6">
          <p v-if="lineFor(g.category)" class="svc-line font-heading text-fg">{{ lineFor(g.category) }}</p>
          <SiteImage
            v-if="coverFor(g.services)"
            :image="coverFor(g.services)!"
            alt=""
            sizes="(min-width: 1024px) 50vw, 100vw"
            loading="lazy"
            class="aspect-[16/7] w-full rounded-card object-cover"
          />
        </div>
        <ul>
          <li v-for="s in g.services" :key="s.slug">
            <NuxtLink
              :to="`/services/${s.slug}`"
              class="svc-link flex items-center justify-between gap-4 border-b border-border py-3.5 font-medium text-fg hover:text-primary"
            >
              {{ s.title }}
              <span aria-hidden="true" class="text-muted">→</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>

    <div v-else class="mt-10 grid gap-12">
      <div v-for="g in groups" :id="groupAnchor(g.category) || undefined" :key="g.category" class="scroll-mt-28">
        <component :is="first ? 'h2' : 'h3'" v-if="showGroupHeadings && g.category" class="eyebrow mb-4">
          {{ g.category }}
        </component>

        <ul v-if="block.variant === 'cards'" class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="s in g.services" :key="s.slug">
            <NuxtLink
              :to="`/services/${s.slug}`"
              class="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-bg p-6 transition hover:border-primary hover:shadow-lg"
            >
              <SiteImage
                v-if="s.cover"
                :image="s.cover"
                alt=""
                sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                loading="lazy"
                class="-mx-6 -mt-6 mb-5 aspect-[16/7] w-[calc(100%+3rem)] max-w-none object-cover"
              />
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

<style scoped>
.svc-line {
  max-width: 24ch;
  font-size: clamp(1.5rem, 2.8vw, 2.2rem);
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.svc-link {
  transition:
    color 0.2s,
    padding 0.3s ease-out;
}
.svc-link:hover {
  padding-left: 0.4rem;
}
@media (prefers-reduced-motion: no-preference) {
  .svc-panel {
    animation: panel-in 0.35s ease-out;
  }
}
@keyframes panel-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
