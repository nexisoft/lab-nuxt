<!-- app/layouts/default.vue -->
<!-- Header and footer variants, banner and decoration all come from the CMS (see useSite). -->
<script setup lang="ts">
const { site } = useSite()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-fg">
    <SiteDecoration />
    <SiteAnnouncement />
    <SiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter />
    <SiteWhatsApp />
    <SiteConsent />
    <SiteSearch v-if="site.navbar.search" />
  </div>
</template>
