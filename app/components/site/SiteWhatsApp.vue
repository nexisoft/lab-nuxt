<!-- app/components/site/SiteWhatsApp.vue -->
<!-- Floating WhatsApp button. Shows when Site settings → Contact has a WhatsApp number; by default
     only on phones, where a chat is quicker than a form. Sits under the cookie banner and the menu. -->
<script setup lang="ts">
const { contact, whatsapp } = useSite()
const where = computed(() => contact.value.whatsappButton ?? 'phones')
</script>

<template>
  <a
    v-if="whatsapp && where !== 'hidden'"
    :href="whatsapp"
    target="_blank"
    rel="noopener"
    aria-label="Chat with us on WhatsApp"
    title="Chat with us on WhatsApp"
    class="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-fg shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden"
    :class="{ 'md:hidden': where === 'phones' }"
  >
    <svg
      viewBox="0 0 24 24"
      class="size-6"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.7-5.1A8.5 8.5 0 1 1 8.1 19.3z" />
      <path d="M9 10c.5 2 2 3.5 4 4l1.2-1.2 2 .8v1.6c-4 .6-8.5-3.9-7.9-7.9H10l.8 2z" />
    </svg>
  </a>
</template>
