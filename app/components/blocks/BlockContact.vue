<!-- app/components/blocks/BlockContact.vue -->
<!-- Contact details from site settings + the lead form (POST /api/contact, validated on both sides). -->
<script setup lang="ts">
import type { ContactBlock } from '#shared/types/site'
import type { LeadErrors, LeadInput } from '#shared/utils/lead'

defineProps<{ block: ContactBlock; first?: boolean }>()
const { contact } = useSite()
const route = useRoute()

const service = typeof route.query.service === 'string' ? route.query.service : ''
const form = reactive<Required<LeadInput>>({
  name: '',
  email: '',
  message: service ? `I'm interested in: ${service}\n\n` : '',
})
const errors = ref<LeadErrors>({})
const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
const failure = ref('')

async function submit() {
  errors.value = validateLead(form)
  if (Object.keys(errors.value).length) return

  status.value = 'sending'
  try {
    await $fetch('/api/contact', { method: 'POST', body: form })
    status.value = 'sent'
    Object.assign(form, { name: '', email: '', message: '' })
  } catch (err) {
    const e = err as { data?: { statusMessage?: string; data?: { errors?: LeadErrors } } }
    errors.value = e.data?.data?.errors ?? {}
    failure.value = e.data?.statusMessage ?? 'Could not send your message. Please try again later.'
    status.value = 'failed'
  }
}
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
            <div>
              <dt class="font-medium text-muted">Phone</dt>
              <dd class="mt-1 font-semibold text-fg">
                <a :href="`tel:${contact.phone.replace(/\s/g, '')}`" class="hover:text-primary">{{ contact.phone }}</a>
              </dd>
            </div>
            <div>
              <dt class="font-medium text-muted">Location</dt>
              <dd class="mt-1 text-fg">{{ contact.address }}</dd>
            </div>
            <div>
              <dt class="font-medium text-muted">Business hours</dt>
              <dd class="mt-1 text-fg">{{ contact.hours }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <form novalidate class="card p-6 sm:p-8 lg:col-span-7" @submit.prevent="submit">
        <p
          v-if="status === 'sent'"
          class="mb-6 rounded-btn border border-primary/30 bg-primary/10 p-4 text-sm font-medium text-fg"
          role="status"
        >
          Thanks for reaching out! We&rsquo;ll get back to you soon.
        </p>
        <p
          v-else-if="status === 'failed'"
          class="mb-6 rounded-btn border border-accent/40 bg-accent/10 p-4 text-sm font-medium text-fg"
          role="alert"
        >
          {{ failure }}
        </p>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label for="name" class="block text-sm font-medium text-fg">Name <span class="text-accent">*</span></label>
            <input
              id="name"
              v-model="form.name"
              type="text"
              autocomplete="name"
              placeholder="Your full name"
              class="field"
              :aria-invalid="!!errors.name"
            />
            <p v-if="errors.name" class="mt-1.5 text-xs font-medium text-accent">{{ errors.name }}</p>
          </div>
          <div>
            <label for="email" class="block text-sm font-medium text-fg"
              >Email <span class="text-accent">*</span></label
            >
            <input
              id="email"
              v-model="form.email"
              type="email"
              autocomplete="email"
              placeholder="you@example.com"
              class="field"
              :aria-invalid="!!errors.email"
            />
            <p v-if="errors.email" class="mt-1.5 text-xs font-medium text-accent">{{ errors.email }}</p>
          </div>
        </div>
        <div class="mt-6">
          <label for="message" class="block text-sm font-medium text-fg">Message</label>
          <textarea
            id="message"
            v-model="form.message"
            rows="5"
            placeholder="Share your goals, timeline, or any details..."
            class="field"
            :aria-invalid="!!errors.message"
          />
          <p v-if="errors.message" class="mt-1.5 text-xs font-medium text-accent">{{ errors.message }}</p>
        </div>
        <button type="submit" :disabled="status === 'sending'" class="btn btn-primary mt-6 w-full sm:w-auto">
          {{ status === 'sending' ? 'Sending...' : 'Send message' }}
        </button>
      </form>
    </div>
  </BlockSection>
</template>
