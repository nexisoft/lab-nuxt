<!-- /newsletter/confirm?token=… : the link in the "please confirm" email. -->
<script setup lang="ts">
const route = useRoute()
const status = ref<'working' | 'confirmed' | 'invalid' | 'error'>('working')
useSeoMeta({ title: 'Confirm your subscription', robots: 'noindex, nofollow' })

// Runs in the browser after the page loads: email security scanners that pre-open links
// don't run it, so they can't confirm (or unsubscribe) on someone's behalf.
onMounted(async () => {
  try {
    const res = await $fetch<{ status: 'confirmed' | 'invalid' }>('/api/newsletter/confirm', {
      method: 'POST',
      body: { token: String(route.query.token ?? '') },
    })
    status.value = res.status
  } catch {
    status.value = 'error'
  }
})
</script>

<template>
  <section class="container-site section-lg">
    <div class="mx-auto max-w-lg text-center">
      <h1 class="text-3xl font-bold tracking-tight text-fg">
        {{
          status === 'confirmed'
            ? "You're subscribed"
            : status === 'working'
              ? 'Confirming…'
              : 'This link does not work'
        }}
      </h1>
      <p v-if="status === 'confirmed'" class="mt-4 text-muted">Thank you for confirming. We'll be in touch.</p>
      <p v-else-if="status === 'invalid'" class="mt-4 text-muted">
        It may have been used already or replaced by a newer email. You can sign up again any time.
      </p>
      <p v-else-if="status === 'error'" class="mt-4 text-muted">Something went wrong. Please try again later.</p>
      <NuxtLink v-if="status !== 'working'" to="/" class="btn btn-primary mt-8">Back to the website</NuxtLink>
    </div>
  </section>
</template>
