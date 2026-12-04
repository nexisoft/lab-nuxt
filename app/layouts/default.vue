<!-- app/layouts/default.vue -->
<!-- Header and footer variants, banner and decoration all come from the CMS (see useSite). -->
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
  </div>
</template>
