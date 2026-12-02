<!-- app/components/forms/NewsletterSignup.vue -->
<!-- Email + button. Starts double opt-in: the person gets an email and is only added after confirming. -->
<script setup lang="ts">
const props = withDefaults(defineProps<{ buttonLabel?: string; source?: string; onPrimary?: boolean }>(), {
  buttonLabel: 'Subscribe',
  source: '',
  onPrimary: false,
})
const route = useRoute()
const email = ref('')
const honeypot = ref('')
const turnstileToken = ref('')
const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
const needsConfirmation = ref(true)
const message = ref('')
const uid = useId()

async function submit() {
  if (!EMAIL_PATTERN.test(email.value.trim())) {
    status.value = 'failed'
    message.value = 'Please enter a valid email address.'
    return
  }
  status.value = 'sending'
  try {
    const res = await $fetch<{ status?: 'pending' | 'confirmed' }>('/api/newsletter/subscribe', {
      method: 'POST',
      body: {
        email: email.value,
        source: props.source || route.path,
        website: honeypot.value,
        turnstileToken: turnstileToken.value,
      },
    })
    needsConfirmation.value = res.status !== 'confirmed'
    status.value = 'sent'
  } catch (err) {
    status.value = 'failed'
    message.value = (err as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Please try again later.'
  }
}
</script>

<template>
  <p v-if="status === 'sent'" role="status" class="text-sm font-medium" :class="onPrimary ? '' : 'text-fg'">
    {{
      needsConfirmation
        ? 'Almost done: check your inbox and click the link to confirm.'
        : "You're subscribed. Thank you! A welcome email is on its way."
    }}
  </p>
  <form v-else novalidate @submit.prevent="submit">
    <div class="flex flex-col gap-2 sm:flex-row">
      <label :for="`${uid}-email`" class="sr-only">Email address</label>
      <input
        :id="`${uid}-email`"
        v-model="email"
        type="email"
        autocomplete="email"
        placeholder="you@example.com"
        class="field !mt-0 flex-1"
        :aria-invalid="status === 'failed'"
        :aria-describedby="status === 'failed' ? `${uid}-msg` : undefined"
      />
      <button type="submit" class="btn btn-primary shrink-0" :disabled="status === 'sending'">
        {{ status === 'sending' ? 'Sending…' : buttonLabel }}
      </button>
    </div>
    <div class="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
      <input v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" />
    </div>
    <TurnstileWidget v-model="turnstileToken" />
    <p v-if="status === 'failed'" :id="`${uid}-msg`" role="alert" class="mt-2 text-sm font-medium">{{ message }}</p>
  </form>
</template>
