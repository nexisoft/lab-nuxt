<!-- app/components/blocks/BlockContact.vue -->
<!-- Contact details from site settings + an optional form built in the CMS (Content → Forms). -->
<script setup lang="ts">
import type { ContactBlock } from '#shared/types/site'

defineProps<{ block: ContactBlock; first?: boolean }>()
const { contact, phones, hours, whatsapp } = useSite()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="block.heading" :text="block.text" :as="first ? 'h1' : 'h2'" />
    <div class="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div class="lg:col-span-5">
        <div class="rounded-card border border-border bg-surface p-6">
          <h2 class="text-lg font-bold text-fg">Direct contact</h2>
          <dl class="mt-5 space-y-4 text-sm">
            <div>
              <dt class="font-medium text-muted">Email</dt>
              <dd class="mt-1 font-semibold text-fg">
                <a :href="`mailto:${contact.email}`" class="hover:text-primary">{{ contact.email }}</a>
              </dd>
            </div>
            <div v-if="phones.length">
              <dt class="font-medium text-muted">{{ phones.length > 1 ? 'Phone numbers' : 'Phone' }}</dt>
              <dd v-for="phone in phones" :key="phone" class="mt-1 font-semibold text-fg">
                <a :href="telUrl(phone)" class="hover:text-primary">{{ phone }}</a>
              </dd>
            </div>
            <div v-if="whatsapp">
              <dt class="font-medium text-muted">WhatsApp</dt>
              <dd class="mt-1 font-semibold text-fg">
                <a :href="whatsapp" target="_blank" rel="noopener" class="hover:text-primary"
                  >Chat with us <span class="sr-only">(opens in a new tab)</span></a
                >
              </dd>
            </div>
            <div>
              <dt class="font-medium text-muted">Location</dt>
              <dd class="mt-1 text-fg">{{ contact.address }}</dd>
              <dd class="mt-1">
                <a
                  :href="directionsUrl(contact.address)"
                  target="_blank"
                  rel="noopener"
                  class="font-semibold text-primary hover:underline"
                  >Get directions <span class="sr-only">(opens Google Maps in a new tab)</span> →</a
                >
              </dd>
            </div>
            <div v-if="hours">
              <dt class="font-medium text-muted">Business hours</dt>
              <dd class="mt-1 text-fg">{{ hours }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div v-if="block.form" class="card p-6 sm:p-8 lg:col-span-7">
        <FormRenderer :form="block.form" />
      </div>
    </div>
  </BlockSection>
</template>
