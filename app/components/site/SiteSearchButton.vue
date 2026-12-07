<!-- app/components/site/SiteSearchButton.vue -->
<!-- Opens quick search. A plain link to /search underneath, so it also works before scripts load. -->
<script setup lang="ts">
const { show } = useQuickSearch()
</script>

<template>
  <a
    href="/search"
    aria-label="Search"
    aria-keyshortcuts="Control+K Meta+K"
    title="Search (Ctrl K)"
    class="flex h-9 w-9 items-center pointer-coarse:h-11 pointer-coarse:w-11 justify-center rounded-btn border border-border text-muted transition-colors hover:bg-surface hover:text-fg"
    @click.prevent="show"
  >
    <svg
      class="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  </a>
</template>
