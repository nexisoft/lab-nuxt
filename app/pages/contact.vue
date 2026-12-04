<!-- app/pages/contact.vue -->
<script setup lang="ts">
interface ContactPageContent {
  eyebrow?: string
  heading?: string
  subheading?: string
  details_heading?: string
  email?: string
  phone?: string
  address?: string
  hours?: string
  success_message?: string
}

const site = useSite()
const { siteName } = site
const { baseUrl, fetchSingleton } = useCms()
const route = useRoute()

const { data: contactCms } = await useAsyncData<ContactPageContent | null>(
  'cms-contact-page',
  () => fetchSingleton<ContactPageContent>('contact_page'),
  { server: false }
)

const contactEmail = computed(() => contactCms.value?.email?.trim() || site.contact.email)
const contactPhone = computed(() => contactCms.value?.phone?.trim() || site.contact.phone)
const contactAddress = computed(() => contactCms.value?.address?.trim() || site.contact.address)
const contactHours = computed(() => contactCms.value?.hours?.trim() || site.contact.hours)

useSeoMeta({
  title: 'Contact',
  description: () => `Get in touch with ${siteName.value} for web development, design, and project inquiries.`,
  ogTitle: () => `Contact ${siteName.value}`,
  ogDescription: () => `Get in touch with ${siteName.value} for web development, design, and project inquiries.`,
})

const initialService = typeof route.query.service === 'string' ? route.query.service : ''

const form = reactive({
  name: '',
  email: '',
  subject: initialService ? `Inquiry: ${initialService}` : '',
  message: '',
})

const errors = reactive<{
  name?: string
  email?: string
  subject?: string
  message?: string
}>({})

const submitted = ref(false)
const submitting = ref(false)
const submitError = ref<string | null>(null)

function validate(): boolean {
  errors.name = undefined
  errors.email = undefined
  errors.subject = undefined
  errors.message = undefined

  let isValid = true

  if (!form.name.trim()) {
    errors.name = 'Please enter your name.'
    isValid = false
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!form.email.trim()) {
    errors.email = 'Please enter your email address.'
    isValid = false
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.'
    isValid = false
  }

  if (!form.subject.trim()) {
    errors.subject = 'Please add a subject for your inquiry.'
    isValid = false
  }

  if (!form.message.trim()) {
    errors.message = 'Please tell us a bit about your project or question.'
    isValid = false
  } else if (form.message.trim().length < 10) {
    errors.message = 'Message should be at least 10 characters.'
    isValid = false
  }

  return isValid
}

async function handleSubmit() {
  submitted.value = false
  submitError.value = null
  if (!validate()) return

  submitting.value = true
  try {
    await $fetch(`${baseUrl}/items/contact_submissions`, {
      method: 'POST',
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        ...(initialService ? { service_slug: initialService } : {}),
      },
    })

    submitted.value = true
    form.name = ''
    form.email = ''
    form.subject = ''
    form.message = ''
  } catch (err: any) {
    submitError.value =
      err?.data?.errors?.[0]?.message ||
      err?.message ||
      'Could not send your message right now. Please try again or email us directly.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="py-16 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="max-w-2xl">
        <p class="text-sm font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
          {{ contactCms?.eyebrow || 'Contact' }}
        </p>
        <h1 class="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          {{ contactCms?.heading || 'Let’s talk about your project' }}
        </h1>
        <p class="mt-4 text-base text-slate-600 dark:text-slate-400">
          {{
            contactCms?.subheading ||
            'Send a message using the form or reach out directly via email, phone, or our office details below.'
          }}
        </p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <!-- Contact Details Column -->
        <div class="space-y-6 lg:col-span-5">
          <div class="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900/50">
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">
              {{ contactCms?.details_heading || 'Direct Contact' }}
            </h2>
            <dl class="mt-5 space-y-4 text-sm">
              <div>
                <dt class="font-medium text-slate-500 dark:text-slate-400">Email</dt>
                <dd class="mt-1 font-semibold text-slate-900 dark:text-white">
                  <a :href="`mailto:${contactEmail}`" class="hover:text-indigo-600 dark:hover:text-indigo-400">
                    {{ contactEmail }}
                  </a>
                </dd>
              </div>
              <div>
                <dt class="font-medium text-slate-500 dark:text-slate-400">Phone</dt>
                <dd class="mt-1 font-semibold text-slate-900 dark:text-white">
                  <a :href="`tel:${contactPhone}`" class="hover:text-indigo-600 dark:hover:text-indigo-400">
                    {{ contactPhone }}
                  </a>
                </dd>
              </div>
              <div>
                <dt class="font-medium text-slate-500 dark:text-slate-400">Location</dt>
                <dd class="mt-1 text-slate-700 dark:text-slate-300">{{ contactAddress }}</dd>
              </div>
              <div>
                <dt class="font-medium text-slate-500 dark:text-slate-400">Business Hours</dt>
                <dd class="mt-1 text-slate-700 dark:text-slate-300">{{ contactHours }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Inquiry Form Column -->
        <div class="lg:col-span-7">
          <form
            novalidate
            class="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/60"
            @submit.prevent="handleSubmit"
          >
            <div
              v-if="submitted"
              class="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {{
                contactCms?.success_message ||
                'Thanks for reaching out! Your message has been saved—we’ll get back to you soon.'
              }}
            </div>

            <div
              v-if="submitError"
              class="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {{ submitError }}
            </div>

            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <!-- Name -->
              <div>
                <label for="name" class="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Name <span class="text-rose-500">*</span>
                </label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  placeholder="Your full name"
                  class="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <p v-if="errors.name" class="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {{ errors.name }}
                </p>
              </div>

              <!-- Email -->
              <div>
                <label for="email" class="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Email <span class="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  placeholder="you@example.com"
                  class="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <p v-if="errors.email" class="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {{ errors.email }}
                </p>
              </div>
            </div>

            <!-- Subject -->
            <div class="mt-6">
              <label for="subject" class="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Subject <span class="text-rose-500">*</span>
              </label>
              <input
                id="subject"
                v-model="form.subject"
                type="text"
                placeholder="How can we help?"
                class="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <p v-if="errors.subject" class="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {{ errors.subject }}
              </p>
            </div>

            <!-- Message -->
            <div class="mt-6">
              <label for="message" class="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Message <span class="text-rose-500">*</span>
              </label>
              <textarea
                id="message"
                v-model="form.message"
                rows="5"
                placeholder="Share your goals, timeline, or any details you'd like us to know..."
                class="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <p v-if="errors.message" class="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {{ errors.message }}
              </p>
            </div>

            <div class="mt-6">
              <button
                type="submit"
                :disabled="submitting"
                class="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {{ submitting ? 'Sending...' : 'Send Message' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>