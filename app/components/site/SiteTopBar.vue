<!-- app/components/site/SiteTopBar.vue -->
<!-- Thin bar above the navbar: phone, email, hours and socials. Scrolls away (not sticky). -->
<script setup lang="ts">
const { contact, socials, hours } = useSite()
</script>

<template>
  <div class="border-b border-border bg-surface text-xs text-muted">
    <div class="container-site flex h-9 items-center justify-between gap-4">
      <div class="flex min-w-0 items-center gap-4">
        <a :href="telUrl(contact.phone)" class="tap-target shrink-0 hover:text-primary">{{ contact.phone }}</a>
        <a :href="`mailto:${contact.email}`" class="tap-target hidden truncate hover:text-primary sm:inline">{{
          contact.email
        }}</a>
        <span v-if="hours" class="hidden truncate lg:inline">{{ hours }}</span>
      </div>
      <div class="flex shrink-0 items-center gap-3">
        <a
          v-for="s in socials"
          :key="s.name"
          :href="s.url"
          target="_blank"
          rel="noopener noreferrer"
          class="tap-target hover:text-primary"
          >{{ s.name }}</a
        >
      </div>
    </div>
  </div>
</template>
