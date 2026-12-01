<!-- app/components/site/SiteNavLinks.vue -->
<!-- Desktop menu links. Items with children open a dropdown on hover and on keyboard focus. -->
<script setup lang="ts">
import type { NavItem } from '#shared/types/site'

withDefaults(defineProps<{ items: NavItem[]; underline?: boolean; align?: 'start' | 'center' | 'end' }>(), {
  underline: false,
  align: 'start',
})
const route = useRoute()

function isActive(item: NavItem): boolean {
  if (item.to === '/') return route.path === '/'
  return route.path.startsWith(item.to.split('#')[0]!)
}
</script>

<template>
  <ul
    class="flex items-center"
    :class="[underline ? 'gap-7' : 'gap-1', { 'justify-center': align === 'center', 'justify-end': align === 'end' }]"
  >
    <li v-for="item in items" :key="item.to + item.label" class="group relative">
      <NuxtLink
        :to="item.to"
        class="inline-flex items-center gap-1 text-sm font-medium transition-colors"
        :class="
          underline
            ? ['border-b-2 py-1', isActive(item) ? 'border-current' : 'border-transparent opacity-80 hover:opacity-100']
            : [
                'rounded-btn px-3.5 py-2',
                isActive(item) ? 'bg-primary/10 text-primary' : 'opacity-80 hover:opacity-100',
              ]
        "
        :aria-haspopup="item.children?.length ? 'true' : undefined"
      >
        {{ item.label }}
        <svg
          v-if="item.children?.length"
          class="h-3.5 w-3.5"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clip-rule="evenodd"
          />
        </svg>
      </NuxtLink>
      <div
        v-if="item.children?.length"
        class="invisible absolute top-full left-0 z-50 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        <ul class="card min-w-56 p-2 text-fg shadow-lg">
          <li v-for="child in item.children" :key="child.label">
            <NuxtLink :to="child.to" class="block rounded-btn px-3 py-2 text-sm hover:bg-surface">{{
              child.label
            }}</NuxtLink>
          </li>
        </ul>
      </div>
    </li>
  </ul>
</template>
