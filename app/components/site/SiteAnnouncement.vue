<!-- app/components/site/SiteAnnouncement.vue -->
<script setup lang="ts">
// Campaign banner. Dismissal is remembered per campaign, so next year's banner shows again.
// Colours: the campaign's own, or the brand colour.
import { announcementColors } from '#shared/utils/decoration'

const { site } = useSite()
const announcement = computed(() => site.value.announcement)
const colors = computed(() => (announcement.value ? announcementColors(announcement.value) : null))
const dismissed = ref(false)
const storageKey = computed(() => `announcement-dismissed:${announcement.value?.id}`)

onMounted(() => {
  dismissed.value = localStorage.getItem(storageKey.value) === String(new Date().getFullYear())
})

function dismiss() {
  dismissed.value = true
  localStorage.setItem(storageKey.value, String(new Date().getFullYear()))
}
</script>

<template>
  <div
    v-if="announcement && !dismissed"
    :class="colors ? undefined : 'on-primary bg-primary text-primary-fg'"
    :style="colors ?? undefined"
    role="region"
    aria-label="Announcement"
  >
    <div class="container-site flex items-center justify-center gap-3 py-2.5 text-center text-sm font-medium">
      <p>
        {{ announcement.text }}
        <NuxtLink
          v-if="announcement.link"
          :to="announcement.link.to"
          class="ml-1 font-semibold underline underline-offset-2"
        >
          {{ announcement.link.label }} &rarr;
        </NuxtLink>
      </p>
      <button
        type="button"
        class="shrink-0 rounded-btn px-2 py-0.5 opacity-80 hover:opacity-100"
        aria-label="Dismiss announcement"
        @click="dismiss"
      >
        &times;
      </button>
    </div>
  </div>
</template>
