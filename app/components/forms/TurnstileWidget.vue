<!-- app/components/forms/TurnstileWidget.vue -->
<!-- Cloudflare Turnstile spam check, only when NUXT_PUBLIC_TURNSTILE_SITE_KEY is set. Usually invisible.
     The script loads on first use, so pages without forms never download it. -->
<script setup lang="ts">
const token = defineModel<string>({ default: '' })
const siteKey = useRuntimeConfig().public.turnstileSiteKey as string
const el = ref<HTMLElement | null>(null)
let widgetId: string | undefined

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id?: string) => void
  remove: (id?: string) => void
}
const w = () => (window as unknown as { turnstile?: Turnstile }).turnstile

function loadScript(): Promise<void> {
  if (w()) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Turnstile failed to load'))
    document.head.appendChild(s)
  })
}

onMounted(async () => {
  if (!siteKey || !el.value) return
  await loadScript().catch(() => undefined)
  widgetId = w()?.render(el.value, {
    sitekey: siteKey,
    callback: (t: string) => (token.value = t),
    'expired-callback': () => (token.value = ''),
  })
})
onBeforeUnmount(() => w()?.remove(widgetId))

/** After a submit the token is used up: get a new one. */
defineExpose({ reset: () => (w()?.reset(widgetId), (token.value = '')) })
</script>

<template>
  <div v-if="siteKey" ref="el" class="mt-2" />
</template>
