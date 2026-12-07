<!-- app/components/site/SiteThemeToggle.vue -->
<script setup lang="ts">
// SSR-safe: the real state is read on mount; the head script already applied it before paint.
const isDark = ref(false)

onMounted(() => {
  isDark.value = document.documentElement.classList.contains('dark')
})

function toggle() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}
</script>

<template>
  <button
    type="button"
    aria-label="Toggle colour theme"
    class="flex h-9 w-9 items-center pointer-coarse:h-11 pointer-coarse:w-11 justify-center rounded-btn border border-border text-muted transition-colors hover:bg-surface hover:text-fg"
    @click="toggle"
  >
    <ClientOnly>
      <svg
        v-if="isDark"
        class="h-4 w-4 text-accent"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path
          d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        />
      </svg>
      <svg
        v-else
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
      <template #fallback><span class="h-4 w-4" /></template>
    </ClientOnly>
  </button>
</template>
