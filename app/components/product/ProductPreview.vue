<!-- app/components/product/ProductPreview.vue -->
<!-- A small working picture of a product, drawn from CMS text rather than a screenshot: a window
     with the product name, tabs for each screen, figures in boxes and rows below. Sharp at any
     size, follows light and dark mode, and is always labelled "Demo data".
     The tabs follow the ARIA tabs pattern: arrow keys, Home and End move between them. Without
     scripts the first screen shows. -->
<script setup lang="ts">
import type { ProductPreview } from '#shared/types/site'

const props = defineProps<{ name: string; preview: ProductPreview }>()

const uid = useId()
const active = ref(0)
const screens = computed(() => props.preview.screens)
const tablist = ref<HTMLElement>()

function select(i: number, focus = false) {
  const n = screens.value.length
  active.value = (i + n) % n
  if (focus) tablist.value?.querySelectorAll<HTMLElement>('[role="tab"]')[active.value]?.focus()
}

function onKey(e: KeyboardEvent) {
  const moves: Record<string, number> = {
    ArrowRight: active.value + 1,
    ArrowLeft: active.value - 1,
    Home: 0,
    End: screens.value.length - 1,
  }
  const to = moves[e.key]
  if (to === undefined) return
  e.preventDefault()
  select(to, true)
}
</script>

<template>
  <figure class="preview overflow-hidden rounded-card border border-border bg-bg text-fg shadow-xl shadow-black/5">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-3">
      <span class="font-semibold">{{ name }}</span>
      <div
        v-if="screens.length > 1"
        ref="tablist"
        role="tablist"
        :aria-label="preview.tabsLabel || `${name} screens`"
        class="ml-auto flex flex-wrap gap-1 rounded-full bg-surface p-1"
        @keydown="onKey"
      >
        <button
          v-for="(screen, i) in screens"
          :id="`${uid}-tab-${i}`"
          :key="screen.tab"
          type="button"
          role="tab"
          :aria-selected="i === active"
          :aria-controls="`${uid}-panel-${i}`"
          :tabindex="i === active ? 0 : -1"
          class="min-h-9 rounded-full px-3 text-xs font-semibold transition-colors"
          :class="i === active ? 'bg-bg text-fg shadow-sm' : 'text-muted hover:text-fg'"
          @click="select(i)"
        >
          {{ screen.tab }}
        </button>
      </div>
    </div>

    <div class="grid gap-3 p-4">
      <div
        v-for="(screen, i) in screens"
        v-show="i === active"
        :id="`${uid}-panel-${i}`"
        :key="screen.tab"
        :role="screens.length > 1 ? 'tabpanel' : undefined"
        :aria-labelledby="screens.length > 1 ? `${uid}-tab-${i}` : undefined"
        :tabindex="screens.length > 1 ? 0 : undefined"
        class="panel grid gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <div v-if="screen.title || screen.note" class="flex flex-wrap items-baseline justify-between gap-x-4">
          <b v-if="screen.title" class="font-semibold">{{ screen.title }}</b>
          <small v-if="screen.note" class="label text-muted">{{ screen.note }}</small>
        </div>
        <dl v-if="screen.figures.length" class="grid grid-cols-2 gap-2">
          <div v-for="f in screen.figures" :key="f.label" class="rounded-[0.75rem] border border-border px-3 py-2.5">
            <dt class="text-[0.68rem] tracking-wider text-muted uppercase">{{ f.label }}</dt>
            <dd class="mt-0.5 text-lg font-bold whitespace-nowrap tabular-nums">{{ f.value }}</dd>
          </div>
        </dl>
        <ul v-if="screen.rows.length" class="text-sm">
          <li
            v-for="r in screen.rows"
            :key="r.label"
            class="flex justify-between gap-4 border-t border-dashed border-border py-2 tabular-nums"
          >
            <span class="text-muted">{{ r.label }}</span>
            <span class="flex items-center gap-2 text-right">
              {{ r.value }}
              <span v-if="r.badge" class="badge">{{ r.badge }}</span>
            </span>
          </li>
        </ul>
      </div>
      <figcaption class="label text-right text-[0.66rem] text-muted">Demo data</figcaption>
    </div>
  </figure>
</template>

<style scoped>
.label {
  font-family: var(--ds-font-label);
}
/* The text stays in the main text colour, so it reads on any theme; the tint carries the colour. */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border-radius: 9999px;
  padding: 0.2rem 0.5rem;
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1;
  background: color-mix(in oklab, var(--ds-accent) 16%, transparent);
}
.badge::before {
  content: '';
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 9999px;
  background: var(--ds-accent);
}
@media (prefers-reduced-motion: no-preference) {
  .panel {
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
