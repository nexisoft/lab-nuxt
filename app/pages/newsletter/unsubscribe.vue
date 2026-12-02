<!-- /newsletter/unsubscribe?token=… : asks first (one button), so link scanners can't unsubscribe people. -->
<script setup lang="ts">
const route = useRoute()
const status = ref<'ask' | 'working' | 'unsubscribed' | 'invalid' | 'error'>('ask')
useSeoMeta({ title: 'Unsubscribe', robots: 'noindex, nofollow' })

async function unsubscribe() {
  status.value = 'working'
  try {
    const res = await $fetch<{ status: 'unsubscribed' | 'invalid' }>('/api/newsletter/unsubscribe', {
      method: 'POST',
      body: { token: String(route.query.token ?? '') },
    })
    status.value = res.status
  } catch {
    status.value = 'error'
  }
}
</script>

<template>
  <section class="container-site section-lg">
    <div class="mx-auto max-w-lg text-center">
      <template v-if="status === 'ask' || status === 'working'">
        <h1 class="text-3xl font-bold tracking-tight text-fg">Unsubscribe from our emails?</h1>
        <p class="mt-4 text-muted">You won't receive our newsletter any more. You can sign up again any time.</p>
        <button type="button" class="btn btn-primary mt-8" :disabled="status === 'working'" @click="unsubscribe">
          {{ status === 'working' ? 'Unsubscribing…' : 'Yes, unsubscribe me' }}
        </button>
      </template>
      <template v-else>
        <h1 class="text-3xl font-bold tracking-tight text-fg">
          {{ status === 'unsubscribed' ? "You're unsubscribed" : 'This link does not work' }}
        </h1>
        <p class="mt-4 text-muted">
          {{
            status === 'unsubscribed'
              ? 'Sorry to see you go. You will not get any more emails from us.'
              : status === 'invalid'
                ? 'It may be old or mistyped. If you keep getting emails, reply to one and we will remove you.'
                : 'Something went wrong. Please try again later.'
          }}
        </p>
        <NuxtLink to="/" class="btn btn-primary mt-8">Back to the website</NuxtLink>
      </template>
    </div>
  </section>
</template>
