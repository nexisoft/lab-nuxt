// app/composables/useTabs.ts
// Keyboard and focus handling for the ARIA tabs pattern: arrow keys move between tabs (wrapping
// at the ends), Home and End jump to the first and last. Put `ref="tablist"` and
// `@keydown="onKey"` on the role="tablist" element; each tab is a button with role="tab".
export function useTabs(count: MaybeRefOrGetter<number>) {
  const active = ref(0)
  const tablist = ref<HTMLElement>()

  function select(i: number, focus = false) {
    const n = toValue(count)
    if (!n) return
    active.value = (i + n) % n
    if (focus) tablist.value?.querySelectorAll<HTMLElement>('[role="tab"]')[active.value]?.focus()
  }

  function onKey(e: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowRight: active.value + 1,
      ArrowLeft: active.value - 1,
      Home: 0,
      End: toValue(count) - 1,
    }
    const to = moves[e.key]
    if (to === undefined) return
    e.preventDefault()
    select(to, true)
  }

  return { active, tablist, select, onKey }
}
