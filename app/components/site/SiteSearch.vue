<!-- app/components/site/SiteSearch.vue -->
<!-- Quick search: Ctrl K / ⌘K or "/" opens it anywhere. The dialog and its code load the first time
     it opens, so pages that never search download none of it. -->
<script setup lang="ts">
const { open, show } = useQuickSearch()
const loaded = ref(false)
watch(open, (value) => value && (loaded.value = true))

function onKey(e: KeyboardEvent) {
  const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')
  if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    open.value = !open.value
  } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    show()
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <LazySiteSearchDialog v-if="loaded" v-model:open="open" />
</template>
