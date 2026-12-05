<!-- app/components/site/SiteMobileLinks.vue -->
<!-- Phone menu links. An item with a dropdown keeps its own link and gets a +/− button that opens its
     links underneath, so long menus stay short. Column headings (Services → groups) list their links
     indented; descriptions are left out to keep the menu quick to scan. -->
<script setup lang="ts">
import type { Link, NavItem } from '#shared/types/site'
import { isActivePath } from '#shared/utils/nav'

defineProps<{ nav: NavItem[]; cta: Link }>()
const route = useRoute()
const id = useId()
const open = ref<number | null>(null)
const toggle = (i: number) => (open.value = open.value === i ? null : i)
</script>

<template>
  <nav aria-label="Mobile navigation">
    <ul class="flex flex-col gap-1">
      <li v-for="(item, i) in nav" :key="item.label">
        <div class="flex items-center gap-1">
          <NuxtLink
            :to="item.to"
            class="block flex-1 rounded-btn px-3 py-2.5 text-base font-medium"
            :class="isActivePath(route.path, item.to) ? 'bg-primary/10 text-primary' : 'hover:bg-surface'"
            >{{ item.label }}</NuxtLink
          >
          <button
            v-if="item.children?.length"
            type="button"
            class="grid size-11 shrink-0 place-items-center rounded-btn text-muted hover:bg-surface hover:text-fg"
            :aria-expanded="open === i"
            :aria-controls="`${id}-${i}`"
            :aria-label="`${open === i ? 'Hide' : 'Show'} ${item.label} links`"
            @click="toggle(i)"
          >
            <svg
              viewBox="0 0 24 24"
              class="size-5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path v-if="open !== i" d="M12 5v14" />
            </svg>
          </button>
        </div>
        <ul
          v-if="item.children?.length"
          v-show="open === i"
          :id="`${id}-${i}`"
          class="mb-2 ml-4 border-l border-border pl-2"
        >
          <li v-for="child in item.children" :key="child.label">
            <NuxtLink
              :to="child.to"
              class="block rounded-btn px-3 py-2 text-sm hover:bg-surface"
              :class="child.links?.length ? 'font-semibold text-fg' : 'text-muted'"
              >{{ child.label }}</NuxtLink
            >
            <ul v-if="child.links?.length" class="mb-1 ml-3">
              <li v-for="link in child.links" :key="link.label">
                <NuxtLink :to="link.to" class="block rounded-btn px-3 py-1.5 text-sm text-muted hover:bg-surface">{{
                  link.label
                }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
    <NuxtLink :to="cta.to" class="btn btn-primary mt-4 w-full">{{ cta.label }}</NuxtLink>
  </nav>
</template>
