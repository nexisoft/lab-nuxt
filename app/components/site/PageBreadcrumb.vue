<!-- app/components/site/PageBreadcrumb.vue -->
<!-- Home / Services / Tax compliance. The last item is the current page, unless `allLinks` is set
     (a post shows Home / Blog / Category above its title). Google gets the trail from breadcrumbLd. -->
<script setup lang="ts">
defineProps<{ items: { label: string; to?: string }[]; allLinks?: boolean }>()
</script>

<template>
  <nav aria-label="Breadcrumb">
    <ol class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
      <li>
        <NuxtLink to="/" class="hover:text-primary hover:underline">Home</NuxtLink>
      </li>
      <li v-for="(item, i) in items" :key="item.label" class="flex items-center gap-2">
        <span aria-hidden="true">/</span>
        <NuxtLink
          v-if="item.to && (allLinks || i < items.length - 1)"
          :to="item.to"
          class="hover:text-primary hover:underline"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else aria-current="page" class="text-fg">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>
