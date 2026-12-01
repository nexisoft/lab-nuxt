<!-- app/components/site/SiteMobileLinks.vue -->
<script setup lang="ts">
import type { Link, NavItem } from '#shared/types/site'

defineProps<{ nav: NavItem[]; cta: Link }>()
const route = useRoute()
const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to.split('#')[0]!))
</script>

<template>
  <nav aria-label="Mobile navigation">
    <ul class="flex flex-col gap-1">
      <li v-for="item in nav" :key="item.label">
        <NuxtLink
          :to="item.to"
          class="block rounded-btn px-3 py-2.5 text-base font-medium"
          :class="isActive(item.to) ? 'bg-primary/10 text-primary' : 'hover:bg-surface'"
          >{{ item.label }}</NuxtLink
        >
        <ul v-if="item.children?.length" class="mb-1 ml-4 border-l border-border pl-2">
          <li v-for="child in item.children" :key="child.label">
            <NuxtLink :to="child.to" class="block rounded-btn px-3 py-2 text-sm text-muted hover:bg-surface">{{
              child.label
            }}</NuxtLink>
          </li>
        </ul>
      </li>
    </ul>
    <NuxtLink :to="cta.to" class="btn btn-primary mt-4 w-full">{{ cta.label }}</NuxtLink>
  </nav>
</template>
