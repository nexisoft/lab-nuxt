// app/composables/useQuickSearch.ts
// Shared open/closed state of quick search (SiteSearch.vue), so any button can open it.
export const useQuickSearch = () => {
  const open = useState('quick-search-open', () => false)
  return { open, show: () => (open.value = true), hide: () => (open.value = false) }
}
