<!-- app/components/site/SiteNavLinks.vue -->
<!-- Desktop menu links. Items with children open a dropdown on hover and on keyboard focus; the item
     itself stays a link to its page. Escape closes the dropdown. Its layout (list, described list or
     columns) comes from the entries: see dropdownLayout. -->
<script setup lang="ts">
import type { NavItem } from '#shared/types/site'
import { dropdownLayout, isActivePath, shiftIntoView } from '#shared/utils/nav'

withDefaults(defineProps<{ items: NavItem[]; underline?: boolean; align?: 'start' | 'center' | 'end' }>(), {
  underline: false,
  align: 'start',
})
const route = useRoute()
const keyOf = (item: NavItem) => item.to + item.label

// Escape hides the open dropdown until the pointer or focus leaves the item.
const dismissed = ref<string | null>(null)

/**
 * Wide dropdowns are centred under their item, then moved sideways to stay inside the window.
 * Narrow ones open from the item's left edge, or its right edge for the last two items, so even a
 * hidden dropdown never sticks out past the window (which would let the page scroll sideways).
 */
function place(e: Event) {
  const panel = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('[data-dropdown]')
  if (!panel) return
  panel.style.setProperty('--shift', '0px')
  const { left, right } = panel.getBoundingClientRect()
  panel.style.setProperty('--shift', `${shiftIntoView(left, right, document.documentElement.clientWidth)}px`)
}

function onKeydown(e: KeyboardEvent, item: NavItem) {
  if (e.key !== 'Escape' || !item.children?.length) return
  dismissed.value = keyOf(item)
  ;(e.currentTarget as HTMLElement).querySelector('a')?.focus()
}

function onFocusout(e: FocusEvent) {
  if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) dismissed.value = null
}

// Up to 4 groups sit in one row; more wrap into two even rows (6 → 3 + 3), at most 4 across.
const columns = (item: NavItem) => {
  const n = item.children?.length ?? 1
  return Math.min(n > 4 ? Math.ceil(n / 2) : n, 4)
}
</script>

<template>
  <ul
    class="flex items-center"
    :class="[underline ? 'gap-7' : 'gap-1', { 'justify-center': align === 'center', 'justify-end': align === 'end' }]"
  >
    <li
      v-for="(item, i) in items"
      :key="keyOf(item)"
      class="group relative"
      @mouseenter="place"
      @focusin="place"
      @mouseleave="dismissed = null"
      @focusout="onFocusout"
      @keydown="onKeydown($event, item)"
    >
      <NuxtLink
        :to="item.to"
        class="inline-flex items-center gap-1 text-sm font-medium transition-colors"
        :class="
          underline
            ? [
                'border-b-2 py-1',
                isActivePath(route.path, item.to)
                  ? 'border-current'
                  : 'border-transparent opacity-80 hover:opacity-100',
              ]
            : [
                'rounded-btn px-3.5 py-2',
                isActivePath(route.path, item.to) ? 'bg-primary/10 text-primary' : 'opacity-80 hover:opacity-100',
              ]
        "
        :aria-haspopup="item.children?.length ? 'true' : undefined"
      >
        {{ item.label }}
        <svg
          v-if="item.children?.length"
          class="h-3.5 w-3.5 transition-transform group-focus-within:rotate-180 group-hover:rotate-180"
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
        v-if="dropdownLayout(item)"
        data-dropdown
        class="invisible absolute top-full z-50 pt-2 text-left opacity-0 transition-[opacity,visibility] duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
        :class="{ 'invisible! opacity-0!': dismissed === keyOf(item) }"
        :style="
          dropdownLayout(item) === 'columns'
            ? { left: '50%', transform: 'translateX(calc(-50% + var(--shift, 0px)))' }
            : i >= items.length - 2
              ? { right: '0', transform: 'translateX(var(--shift, 0px))' }
              : { left: '0', transform: 'translateX(var(--shift, 0px))' }
        "
      >
        <div
          class="card overflow-hidden text-fg shadow-lg"
          :style="
            dropdownLayout(item) === 'columns'
              ? { width: `min(${columns(item) * 14}rem, calc(100vw - 2rem))` }
              : undefined
          "
        >
          <!-- Plain list -->
          <ul v-if="dropdownLayout(item) === 'list'" class="min-w-56 p-2">
            <li v-for="child in item.children" :key="child.label">
              <NuxtLink :to="child.to" class="block rounded-btn px-3 py-2 text-sm hover:bg-surface">{{
                child.label
              }}</NuxtLink>
            </li>
          </ul>

          <!-- Described list: one column, two when there are more than three entries -->
          <ul
            v-else-if="dropdownLayout(item) === 'described'"
            class="grid gap-1 p-2"
            :class="(item.children?.length ?? 0) > 3 ? 'w-[36rem] grid-cols-2' : 'w-80'"
          >
            <li v-for="child in item.children" :key="child.label">
              <NuxtLink :to="child.to" class="block rounded-btn px-3 py-2.5 hover:bg-surface">
                <span class="block text-sm font-semibold">{{ child.label }}</span>
                <span v-if="child.description" class="mt-0.5 block text-sm text-muted">{{ child.description }}</span>
              </NuxtLink>
            </li>
          </ul>

          <!-- Columns: each entry is a heading with its own links -->
          <div
            v-else
            class="grid gap-x-2 gap-y-4 p-3"
            :style="{ gridTemplateColumns: `repeat(${columns(item)}, minmax(0, 1fr))` }"
          >
            <div v-for="child in item.children" :key="child.label">
              <NuxtLink :to="child.to" class="block rounded-btn px-3 py-2 hover:bg-surface">
                <span class="block font-heading text-base font-semibold">{{ child.label }}</span>
                <span v-if="child.description" class="mt-0.5 block text-xs text-muted">{{ child.description }}</span>
              </NuxtLink>
              <ul v-if="child.links?.length">
                <li v-for="link in child.links" :key="link.label">
                  <NuxtLink
                    :to="link.to"
                    class="block rounded-btn px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
                    >{{ link.label }}</NuxtLink
                  >
                </li>
              </ul>
            </div>
          </div>

          <NuxtLink
            v-if="item.allLabel"
            :to="item.to"
            class="block border-t border-border px-5 py-3 text-sm font-semibold text-primary hover:bg-surface"
            >{{ item.allLabel }} <span aria-hidden="true">→</span></NuxtLink
          >
        </div>
      </div>
    </li>
  </ul>
</template>
