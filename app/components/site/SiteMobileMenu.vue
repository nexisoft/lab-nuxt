<!-- app/components/site/SiteMobileMenu.vue -->
<!-- Three styles chosen in settings: dropdown (under the bar), drawer (slides in) and fullscreen. -->
<script setup lang="ts">
import type { NavbarOptions } from '#shared/types/site'

// Extra classes go to the dropdown panel only (the other styles are teleported to <body>).
defineOptions({ inheritAttrs: false })
const props = defineProps<{ open: boolean; variant: NavbarOptions['mobileMenu'] }>()
const emit = defineEmits<{ close: [] }>()
const { nav, cta } = useSite()

// Escape closes; drawer and fullscreen lock page scrolling while open.
if (import.meta.client) {
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.open && emit('close')
  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
    document.documentElement.style.overflow = ''
  })
  watch(
    () => props.open,
    (open) => {
      document.documentElement.style.overflow = open && props.variant !== 'dropdown' ? 'hidden' : ''
    },
  )
}
</script>

<template>
  <!-- Dropdown -->
  <div
    v-if="variant === 'dropdown'"
    v-show="open"
    id="site-mobile-menu"
    v-bind="$attrs"
    class="border-t border-border bg-bg text-fg"
  >
    <SiteMobileLinks class="container-site py-4" :nav="nav" :cta="cta" />
  </div>

  <!-- Drawer / fullscreen -->
  <Teleport v-else to="body">
    <Transition name="menu-fade">
      <div v-if="open" class="fixed inset-0 z-50" @click.self="emit('close')">
        <div
          v-if="variant === 'drawer'"
          class="absolute inset-0 bg-black/40"
          aria-hidden="true"
          @click="emit('close')"
        />
        <div
          id="site-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          class="absolute flex flex-col bg-bg text-fg"
          :class="variant === 'drawer' ? 'menu-drawer inset-y-0 right-0 w-80 max-w-[85vw] shadow-xl' : 'inset-0'"
        >
          <div class="flex items-center justify-between px-5 py-4">
            <SiteBrand size="sm" />
            <SiteMenuButton :open="true" @toggle="emit('close')" />
          </div>
          <SiteMobileLinks
            class="flex-1 overflow-y-auto px-5 pb-8"
            :class="variant === 'fullscreen' && 'mx-auto w-full max-w-md pt-6 text-center [&_a]:text-2xl'"
            :nav="nav"
            :cta="cta"
          />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: opacity 200ms ease;
}
.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
}
.menu-fade-enter-active .menu-drawer,
.menu-fade-leave-active .menu-drawer {
  transition: transform 250ms ease;
}
.menu-fade-enter-from .menu-drawer,
.menu-fade-leave-to .menu-drawer {
  transform: translateX(100%);
}
@media (prefers-reduced-motion: reduce) {
  .menu-fade-enter-active,
  .menu-fade-leave-active,
  .menu-fade-enter-active .menu-drawer,
  .menu-fade-leave-active .menu-drawer {
    transition: none;
  }
}
</style>
