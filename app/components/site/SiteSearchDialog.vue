<!-- app/components/site/SiteSearchDialog.vue -->
<!-- The quick search window (opened by SiteSearch.vue). Fetches the search index once, then
     searches as you type, in the browser. Arrow keys move through results, Enter opens one,
     Esc or a click outside closes it. A native <dialog>, so focus stays inside while it is open. -->
<script setup lang="ts">
import type { SearchEntry } from '#shared/utils/search'

const open = defineModel<boolean>('open', { required: true })
const { cta } = useSite()
const route = useRoute()

const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const list = ref<HTMLElement>()
const query = ref('')
const active = ref(0)

// Fetched the first time search opens, then kept for the visit.
const index = useState<SearchEntry[] | null>('quick-search-index', () => null)
const failed = ref(false)
async function load() {
  if (index.value) return
  try {
    index.value = await $fetch<SearchEntry[]>('/api/search')
    failed.value = false
  } catch {
    failed.value = true
  }
}

const groups = computed(() => groupResults(searchEntries(index.value ?? [], query.value)))
const flat = computed(() => groups.value.flatMap((g) => g.items))
const optionId = (entry: SearchEntry) => `search-option-${flat.value.indexOf(entry)}`
watch(query, () => (active.value = 0))

function sync(value: boolean) {
  if (!value) return dialog.value?.close()
  if (!dialog.value?.open) dialog.value?.showModal()
  input.value?.select()
  load()
}
// This component first mounts because search was opened, so it opens itself on mount.
onMounted(() => sync(open.value))
watch(open, sync)
// Leaving the page (a result, the back button) closes search.
watch(
  () => route.fullPath,
  () => (open.value = false),
)

function move(step: number) {
  const n = flat.value.length
  if (!n) return
  active.value = (active.value + step + n) % n
  nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}

// Esc is handled on the box too: in a search box the browser's first Esc only clears the text.
function choose(entry?: SearchEntry) {
  if (!entry) return
  open.value = false
  navigateTo(entry.to)
}

// A click on the dimmed backdrop lands on the <dialog> element itself.
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    aria-label="Search this site"
    class="m-0 mx-auto mt-[10vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-card border border-border bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/40"
    @click="onDialogClick"
    @close="open = false"
  >
    <div class="flex items-center gap-3 border-b border-border px-4">
      <svg
        class="h-5 w-5 shrink-0 text-muted"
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
      <input
        ref="input"
        v-model="query"
        type="search"
        role="combobox"
        aria-label="Search"
        aria-autocomplete="list"
        aria-controls="search-results"
        :aria-expanded="flat.length > 0"
        :aria-activedescendant="flat.length ? `search-option-${active}` : undefined"
        placeholder="Search services, work and articles"
        autocomplete="off"
        spellcheck="false"
        class="h-14 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-muted"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="choose(flat[active])"
        @keydown.esc.prevent="open = false"
      />
      <button
        type="button"
        class="rounded border border-border px-1.5 py-0.5 text-xs text-muted hover:text-fg"
        @click="open = false"
      >
        Esc<span class="sr-only"> (close search)</span>
      </button>
    </div>

    <div ref="list" class="max-h-[60vh] overflow-y-auto overscroll-contain">
      <ul v-if="flat.length" id="search-results" role="listbox" aria-label="Results" class="py-2">
        <li v-for="group in groups" :key="group.kind" role="presentation">
          <p :id="`search-group-${group.kind}`" class="px-4 pt-3 pb-1 text-xs font-semibold text-muted uppercase">
            {{ group.label }}
          </p>
          <ul role="group" :aria-labelledby="`search-group-${group.kind}`">
            <li
              v-for="entry in group.items"
              :id="optionId(entry)"
              :key="entry.to"
              role="option"
              :aria-selected="flat[active] === entry"
            >
              <NuxtLink
                :to="entry.to"
                tabindex="-1"
                class="block px-4 py-2.5"
                :class="flat[active] === entry ? 'bg-surface' : ''"
                @mousemove="active = flat.indexOf(entry)"
                @click.prevent="choose(entry)"
              >
                <span class="block font-medium" :class="flat[active] === entry ? 'text-primary' : 'text-fg'">
                  {{ entry.title }}
                </span>
                <span v-if="entry.text" class="mt-0.5 block truncate text-sm text-muted">{{ entry.text }}</span>
              </NuxtLink>
            </li>
          </ul>
        </li>
      </ul>

      <p v-else-if="failed" class="px-4 py-8 text-center text-sm text-muted">
        Search is not available right now. Please try again in a moment.
      </p>
      <p v-else-if="query.trim() && index" class="px-4 py-8 text-center text-sm text-muted">
        Nothing matches “{{ query.trim() }}”. Try a shorter word, or
        <NuxtLink :to="cta.to" class="text-primary underline underline-offset-2" @click="open = false"
          >ask us directly</NuxtLink
        >.
      </p>
      <p v-else-if="!query.trim()" class="px-4 py-8 text-center text-sm text-muted">
        Type a word: a service, a client, a topic.
      </p>
    </div>

    <p class="sr-only" aria-live="polite">
      {{ query.trim() && index ? `${flat.length} result${flat.length === 1 ? '' : 's'}` : '' }}
    </p>
    <div
      class="hidden gap-5 border-t border-border px-4 py-2.5 text-xs text-muted sm:flex [@media(pointer:coarse)]:hidden"
    >
      <span><kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> to move</span>
      <span><kbd class="kbd">Enter</kbd> to open</span>
      <span><kbd class="kbd">Esc</kbd> to close</span>
    </div>
  </dialog>
</template>

<style scoped>
/* The browser's own clear button would sit next to Esc and do less. */
input[type='search']::-webkit-search-cancel-button {
  display: none;
}
.kbd {
  border: 1px solid var(--ds-border);
  border-radius: 0.25rem;
  padding: 0 0.3rem;
  font-family: inherit;
}
</style>
