<!-- app/components/forms/FormRenderer.vue -->
<!--
  Renders a form built by an editor in the CMS (any fields, in their order and widths), validates it
  with the same rules the server uses, and posts to /api/forms/:id.
  Spam: a hidden "website" field (bots fill it, people never see it), the server's rate limit,
  and Turnstile when configured. A field can be pre-filled from the URL: /contact?service=redesign.
  Forms with Step fields are shown one step at a time: a progress bar, Back and Next, and each step
  is checked before the next one opens (formSteps in shared/utils/forms.ts).
-->
<script setup lang="ts">
import type { FormField, SiteForm } from '#shared/types/site'

const props = defineProps<{ form: SiteForm }>()
const route = useRoute()

const initial = (f: FormField) => {
  const fromUrl = route.query[f.name]
  if (f.type === 'cards') {
    // ?needs=website,app picks those cards; unknown values are ignored.
    const picked = (typeof fromUrl === 'string' ? fromUrl.split(',') : []).filter((v) =>
      f.options?.some((o) => o.value === v),
    )
    return f.multiple ? picked : (picked[0] ?? '')
  }
  if (typeof fromUrl === 'string') {
    if (f.type === 'checkbox') return fromUrl === 'true'
    // Choices only accept one of their own options (a bad link can't select something invalid).
    const choice = f.type === 'select' || f.type === 'radio'
    if (!choice || f.options?.some((o) => o.value === fromUrl)) return fromUrl
  }
  return f.defaultValue ?? (f.type === 'checkbox' ? false : '')
}
const inputs = computed(() => props.form.fields.filter((f) => f.type !== 'step'))
const values = reactive<Record<string, unknown>>(Object.fromEntries(inputs.value.map((f) => [f.name, initial(f)])))

const steps = computed(() => formSteps(props.form.fields))
const stepIndex = ref(0)
const multiStep = computed(() => steps.value.length > 1)
const step = computed(() => steps.value[stepIndex.value] ?? { fields: inputs.value })
const lastStep = computed(() => stepIndex.value >= steps.value.length - 1)
const shown = computed(() => (multiStep.value ? step.value.fields : inputs.value))
const stepHeading = ref<HTMLElement | null>(null)

/** Opens a step and moves focus to its title, so screen readers announce it. */
function goTo(index: number) {
  stepIndex.value = Math.max(0, Math.min(index, steps.value.length - 1))
  nextTick(() => {
    stepHeading.value?.focus({ preventScroll: true })
    root.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
}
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
  if (f.type === 'cards') return 12
  const w = Number(f.width) || 100
  return w >= 100 ? 12 : Math.max(3, Math.round((w / 100) * 12))
}

function focusFirstError() {
  nextTick(() => root.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
}

/** Errors may sit on an earlier step (or come back from the server): open that step first. */
function showErrors() {
  const at = firstStepWithError(steps.value, errors.value)
  if (multiStep.value && at >= 0) stepIndex.value = at
  focusFirstError()
}

async function submit() {
  // Not the last step: check this step's fields, then open the next one.
  if (multiStep.value && !lastStep.value) {
    errors.value = validateSubmission(step.value.fields, values).errors
    if (Object.keys(errors.value).length) return focusFirstError()
    return goTo(stepIndex.value + 1)
  }
  errors.value = validateSubmission(props.form.fields, values).errors
  if (Object.keys(errors.value).length) return showErrors()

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
    showErrors()
  }
}
</script>

<template>
  <!-- Confirmation: trusted HTML written by an editor in the CMS. -->
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-if="status === 'sent'" class="prose-site" role="status" v-html="confirmationHtml" />

  <!-- scroll-mt: when a step opens, the form's top stays clear of a sticky header. -->
  <form v-else ref="root" novalidate class="scroll-mt-28" @submit.prevent="submit">
    <p
      v-if="status === 'failed'"
      class="mb-6 rounded-btn border border-border bg-surface p-4 text-sm font-medium text-fg"
      role="alert"
    >
      {{ failure }}
    </p>

    <!-- Steps: where you are, what this step is about. Done steps can be reopened. -->
    <div v-if="multiStep" class="mb-8">
      <ol class="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label="Steps">
        <li v-for="(s, i) in steps" :key="i" :aria-current="i === stepIndex ? 'step' : undefined">
          <button
            v-if="i < stepIndex"
            type="button"
            class="text-muted underline-offset-2 hover:text-fg hover:underline"
            @click="goTo(i)"
          >
            {{ i + 1 }}. {{ s.title || `Step ${i + 1}` }}<span class="sr-only"> (done, go back)</span>
          </button>
          <span v-else :class="i === stepIndex ? 'font-semibold text-fg' : 'text-muted'">
            {{ i + 1 }}. {{ s.title || `Step ${i + 1}` }}
          </span>
        </li>
      </ol>
      <div class="mt-3 h-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div
          class="h-full rounded-full bg-primary transition-[width] duration-300"
          :style="{ width: `${((stepIndex + 1) / steps.length) * 100}%` }"
        />
      </div>
      <h3 ref="stepHeading" tabindex="-1" class="mt-6 font-heading text-xl font-semibold text-fg outline-none">
        <span class="sr-only">Step {{ stepIndex + 1 }} of {{ steps.length }}: </span
        >{{ step.title || `Step ${stepIndex + 1}` }}
      </h3>
      <p v-if="step.description" class="mt-1 text-muted">{{ step.description }}</p>
    </div>

    <div class="grid grid-cols-12 gap-x-4 gap-y-5">
      <div v-for="f in shown" :key="f.name" class="form-field" :style="{ '--span': span(f) }">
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

        <!-- Choice cards: one (radio) or several (checkboxes), each option a large card -->
        <fieldset
          v-else-if="f.type === 'cards'"
          :aria-describedby="errors[f.name] ? `${fieldId(f.name)}-error` : undefined"
        >
          <legend class="text-sm font-medium text-fg">
            {{ f.label || f.name }}<span v-if="f.required" class="text-primary" aria-hidden="true"> *</span>
            <span v-if="f.multiple" class="font-normal text-muted"> (pick any)</span>
          </legend>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <label
              v-for="o in f.options"
              :key="o.value"
              class="flex cursor-pointer items-start gap-3 rounded-card border border-border bg-bg p-4 transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
            >
              <input
                v-if="f.multiple"
                v-model="values[f.name] as string[]"
                type="checkbox"
                :value="o.value"
                class="mt-1 h-4 w-4 shrink-0 accent-[var(--ds-primary)]"
                :aria-invalid="Boolean(errors[f.name])"
              />
              <input
                v-else
                v-model="values[f.name]"
                type="radio"
                :name="fieldId(f.name)"
                :value="o.value"
                class="mt-1 h-4 w-4 shrink-0 accent-[var(--ds-primary)]"
                :aria-invalid="Boolean(errors[f.name])"
              />
              <span>
                <span class="block font-medium text-fg">{{ o.label }}</span>
                <span v-if="o.description" class="mt-0.5 block text-sm text-muted">{{ o.description }}</span>
              </span>
            </label>
          </div>
        </fieldset>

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

    <TurnstileWidget v-if="lastStep" ref="turnstile" v-model="turnstileToken" />

    <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
      <button v-if="multiStep && stepIndex > 0" type="button" class="btn btn-secondary" @click="goTo(stepIndex - 1)">
        Back
      </button>
      <button v-if="multiStep && !lastStep" type="submit" class="btn btn-primary">Next</button>
      <button v-else type="submit" class="btn btn-primary" :disabled="status === 'sending'">
        {{ status === 'sending' ? 'Sending…' : form.submitLabel || 'Send' }}
      </button>
    </div>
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
