<!-- app/components/site/SiteConsent.vue -->
<!-- Cookie banner: only when the site uses tracking that needs consent. Accept and Decline are
     equally easy (a fair choice is what the Data Protection Act expects). -->
<script setup lang="ts">
const { needsConsent, open, decide } = useConsent()
const { footerLinks } = useSite()
const privacy = computed(() => footerLinks.value.legal.find((l) => /privacy/i.test(l.to + l.label)))
</script>

<template>
  <ClientOnly>
    <div
      v-if="needsConsent && open"
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-text"
      class="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-card border border-border bg-bg p-5 shadow-xl sm:inset-x-auto sm:right-4 sm:bottom-4"
    >
      <h2 id="consent-title" class="text-base font-bold text-fg">Cookies</h2>
      <p id="consent-text" class="mt-1.5 text-sm text-muted">
        We'd like to use analytics and advertising cookies to understand how the site is used and to measure our ads.
        They only load if you accept.
        <NuxtLink v-if="privacy" :to="privacy.to" class="font-medium text-primary underline">Privacy policy</NuxtLink>
      </p>
      <div class="mt-4 flex gap-3">
        <button type="button" class="btn btn-secondary flex-1" @click="decide('declined')">Decline</button>
        <button type="button" class="btn btn-primary flex-1" @click="decide('accepted')">Accept</button>
      </div>
    </div>
  </ClientOnly>
</template>
