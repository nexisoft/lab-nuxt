// app/composables/useScrolled.ts
// True once the page has scrolled past `threshold` px. Always false during SSR.
export function useScrolled(threshold = 8) {
  const scrolled = ref(false)
  if (import.meta.client) {
    const update = () => (scrolled.value = window.scrollY > threshold)
    onMounted(() => {
      update()
      window.addEventListener('scroll', update, { passive: true })
    })
    onBeforeUnmount(() => window.removeEventListener('scroll', update))
  }
  return scrolled
}
