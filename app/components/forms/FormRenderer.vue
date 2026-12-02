<!-- app/components/forms/FormRenderer.vue -->
<!--
  Renders a form built by an editor in the CMS (any fields, in their order and widths), validates it
  with the same rules the server uses, and posts to /api/forms/:id.
  Spam: a hidden "website" field (bots fill it, people never see it), the server's rate limit,
  and Turnstile when configured. A field can be pre-filled from the URL: /contact?service=redesign.
-->
<script setup lang="ts">
import type { FormField, SiteForm } from '#shared/types/site'

const props = defineProps<{ form: SiteForm }>()
const route = useRoute()

const initial = (f: FormField) => {
  const fromUrl = route.query[f.name]
  if (typeof fromUrl === 'string') {
    if (f.type === 'checkbox') return fromUrl === 'true'
    // Choices only accept one of their own options (a bad link can't select something invalid).
    const choice = f.type === 'select' || f.type === 'radio'
    if (!choice || f.options?.some((o) => o.value === fromUrl)) return fromUrl
  }
  return f.defaultValue ?? (f.type === 'checkbox' ? false : '')
}
const values = reactive<Record<string, unknown>>(Object.fromEntries(props.form.fields.map((f) => [f.name, initial(f)])))
const honeypot = ref('')
const turnstileToken = ref('')
const turnstile = ref<{ reset: () => void } | null>(null)
const errors = ref<Record<string, string>>({})
const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
const failure = ref('')
const root = ref<HTMLFormElement | null>(null)
const uid = useId()
const fieldId = (name: string) => `${uid}-${name}`

const confirmationHtml = computed(() =>
  props.form.confirmation.type === 'message' && props.form.confirmation.html
    ? props.form.confirmation.html
    : '<p>Thank you, we received your message.</p>',
)

const span = (f: FormField) => {
  const w = Number(f.width) || 100
  return w >= 100 ? 12 : Math.max(3, Math.round((w / 100) * 12))
}

function focusFirstError() {
  nextTick(() => root.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

async function submit() {
  errors.value = validateSubmission(props.form.fields, values).errors
  if (Object.keys(errors.value).length) return focusFirstError()

  status.value = 'sending'
  try {
    await $fetch(`/api/forms/${props.form.id}`, {
      method: 'POST',
      body: { data: values, website: honeypot.value, turnstileToken: turnstileToken.value },
    })
    if (props.form.confirmation.type === 'redirect') {
      await navigateTo(props.form.confirmation.url, { external: /^https?:\/\//.test(props.form.confirmation.url) })
      return
    }
    status.value = 'sent'
  } catch (err) {
    const e = err as { data?: { statusMessage?: string; data?: { errors?: Record<string, string> } } }
    errors.value = e.data?.data?.errors ?? {}
    failure.value = e.data?.statusMessage ?? 'Could not send your message. Please try again later.'
    status.value = 'failed'
    turnstile.value?.reset()
    focusFirstError()
  }
}
</script>

<template>
  <!-- Confirmation: trusted HTML written by an editor in the CMS. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-if="status === 'sent'" class="prose-site" role="status" v-html="confirmationHtml" />

  <form v-else ref="root" novalidate @submit.prevent="submit">
    <p
      v-if="status === 'failed'"
      class="mb-6 rounded-btn border border-border bg-surface p-4 text-sm font-medium text-fg"
      role="alert"
    >
      {{ failure }}
    </p>

    <div class="grid grid-cols-12 gap-x-4 gap-y-5">
      <div v-for="f in form.fields" :key="f.name" class="form-field" :style="{ '--span': span(f) }">
        <!-- Checkbox: box first, label after -->
        <label v-if="f.type === 'checkbox'" :for="fieldId(f.name)" class="flex items-start gap-3 text-sm text-fg">
          <input
            :id="fieldId(f.name)"
            v-model="values[f.name]"
            type="checkbox"
            class="mt-0.5 h-4 w-4 accent-[var(--ds-primary)]"
            :aria-invalid="Boolean(errors[f.name])"
            :aria-describedby="errors[f.name] ? `${fieldId(f.name)}-error` : undefined"
          />
          <span>{{ f.label || f.name }}<span v-if="f.required" class="text-primary" aria-hidden="true"> *</span></span>
        </label>

        <!-- Radio group -->
        <fieldset v-else-if="f.type === 'radio'">
          <legend class="text-sm font-medium text-fg">
            {{ f.label || f.name }}<span v-if="f.required" class="text-primary" aria-hidden="true"> *</span>
          </legend>
          <div class="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            <label v-for="o in f.options" :key="o.value" class="flex items-center gap-2 text-sm text-fg">
              <input
                v-model="values[f.name]"
                type="radio"
                :name="fieldId(f.name)"
                :value="o.value"
                class="accent-[var(--ds-primary)]"
                :aria-invalid="Boolean(errors[f.name])"
              />
              {{ o.label }}
            </label>
          </div>
        </fieldset>

        <template v-else>
          <label :for="fieldId(f.name)" class="text-sm font-medium text-fg">
            {{ f.label || f.name }}<span v-if="f.required" class="text-primary" aria-hidden="true"> *</span>
          </label>
          <textarea
            v-if="f.type === 'textarea'"
            :id="fieldId(f.name)"
            v-model="values[f.name] as string"
            rows="5"
            class="field"
            :placeholder="f.placeholder"
            :required="f.required"
            :aria-invalid="Boolean(errors[f.name])"
            :aria-describedby="errors[f.name] ? `${fieldId(f.name)}-error` : undefined"
          />
          <select
            v-else-if="f.type === 'select'"
            :id="fieldId(f.name)"
            v-model="values[f.name] as string"
            class="field"
            :required="f.required"
            :aria-invalid="Boolean(errors[f.name])"
            :aria-describedby="errors[f.name] ? `${fieldId(f.name)}-error` : undefined"
          >
            <option value="">{{ f.placeholder || 'Choose…' }}</option>
            <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <input
            v-else
            :id="fieldId(f.name)"
            v-model="values[f.name] as string"
            :type="f.type === 'email' ? 'email' : f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'"
            :autocomplete="
              f.type === 'email' ? 'email' : f.name === 'name' ? 'name' : f.name === 'phone' ? 'tel' : undefined
            "
            class="field"
            :placeholder="f.placeholder"
            :required="f.required"
            :aria-invalid="Boolean(errors[f.name])"
            :aria-describedby="errors[f.name] ? `${fieldId(f.name)}-error` : undefined"
          />
        </template>
        <p v-if="errors[f.name]" :id="`${fieldId(f.name)}-error`" class="mt-1.5 text-sm font-medium text-primary">
          {{ errors[f.name] }}
        </p>
      </div>
    </div>

    <!-- Honeypot: hidden from people and screen readers; bots fill it in. -->
    <div class="honeypot" aria-hidden="true">
      <label :for="`${uid}-website`">Website</label>
      <input :id="`${uid}-website`" v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" />
    </div>

    <TurnstileWidget ref="turnstile" v-model="turnstileToken" />

    <button type="submit" class="btn btn-primary mt-6 w-full sm:w-auto" :disabled="status === 'sending'">
      {{ status === 'sending' ? 'Sending…' : form.submitLabel || 'Send' }}
    </button>
  </form>
</template>

<style scoped>
.form-field {
  grid-column: 1 / -1;
}
@media (min-width: 640px) {
  .form-field {
    grid-column: span var(--span) / span var(--span);
  }
}
.honeypot {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
</style>
