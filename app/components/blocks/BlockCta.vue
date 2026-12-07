<!-- app/components/blocks/BlockCta.vue -->
<!-- A call to action. "banner": text and buttons on the brand colour; "centered": a centred
     heading; "statement": a very large centred heading, for the end of a page. Optionally a
     WhatsApp button and a line with the phone numbers, email and opening hours from Site settings. -->
<script setup lang="ts">
import type { CtaBlock } from '#shared/types/site'

const props = defineProps<{ block: CtaBlock; first?: boolean }>()
const { contact, phones, hours, whatsapp } = useSite()

const chat = computed(() => (props.block.whatsapp ? whatsapp.value : null))
const banner = computed(() => props.block.variant !== 'centered' && props.block.variant !== 'statement')
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div
      v-if="banner"
      class="on-primary flex flex-col items-start justify-between gap-6 rounded-card bg-primary px-8 py-12 text-primary-fg lg:flex-row lg:items-center lg:px-12"
    >
      <div class="max-w-2xl">
        <component :is="first ? 'h1' : 'h2'" class="text-2xl font-bold tracking-tight sm:text-3xl">
          <HeadingText :text="block.heading" />
        </component>
        <p v-if="block.text" class="mt-2 text-sm opacity-90 sm:text-base">{{ block.text }}</p>
        <p v-if="block.showContact" class="contact-line mt-5 text-sm opacity-90">
          <a v-for="phone in phones" :key="phone" :href="telUrl(phone)">{{ phone }}</a>
          <a :href="`mailto:${contact.email}`">{{ contact.email }}</a>
          <span v-if="hours">{{ hours }}</span>
        </p>
      </div>
      <div class="flex shrink-0 flex-wrap gap-3">
        <NuxtLink :to="block.cta.to" class="btn btn-primary">{{ block.cta.label }}</NuxtLink>
        <a
          v-if="chat"
          :href="chat"
          target="_blank"
          rel="noopener"
          class="btn border-primary-fg/60 text-primary-fg hover:bg-primary-fg/10"
        >
          WhatsApp <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>

    <div v-else class="mx-auto text-center" :class="block.variant === 'statement' ? 'max-w-5xl' : 'max-w-2xl'">
      <component
        :is="first ? 'h1' : 'h2'"
        class="font-bold tracking-tight text-fg"
        :class="block.variant === 'statement' ? 'statement font-heading' : 'text-3xl'"
      >
        <HeadingText :text="block.heading" />
      </component>
      <p
        v-if="block.text"
        class="mx-auto max-w-2xl text-muted"
        :class="block.variant === 'statement' ? 'lead mt-6' : 'mt-3'"
      >
        {{ block.text }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <NuxtLink :to="block.cta.to" class="btn btn-primary">{{ block.cta.label }}</NuxtLink>
        <a v-if="chat" :href="chat" target="_blank" rel="noopener" class="btn btn-secondary">
          WhatsApp <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <p v-if="block.showContact" class="contact-line mt-10 justify-center text-muted">
        <a v-for="phone in phones" :key="phone" :href="telUrl(phone)">{{ phone }}</a>
        <a :href="`mailto:${contact.email}`">{{ contact.email }}</a>
        <span v-if="hours">{{ hours }}</span>
      </p>
    </div>
  </BlockSection>
</template>

<style scoped>
.statement {
  font-size: clamp(2.8rem, 8vw, 6.5rem);
  line-height: 1;
}
.contact-line {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
}
.contact-line a {
  white-space: nowrap;
  text-underline-offset: 3px;
}
.contact-line a:hover {
  text-decoration: underline;
}
</style>
