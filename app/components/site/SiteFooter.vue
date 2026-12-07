<!-- app/components/site/SiteFooter.vue -->
<script setup lang="ts">
// Two layouts chosen in the CMS: "columns" (full footer) and "minimal" (one line).
const { site, settings, brand, siteName, footerLinks, contact, phones, socials } = useSite()
const newsletter = computed(() => (settings.value.newsletter?.footerSignup ? settings.value.newsletter : null))
// "Cookie settings" only exists when the site uses tracking that needs consent.
const { needsConsent, reopen } = useConsent()
const variant = computed(() => site.value.footer)
const year = new Date().getFullYear()

const columns = computed(() => [
  { title: 'Company', links: footerLinks.value.company },
  { title: 'Resources', links: footerLinks.value.resources },
  { title: 'Legal', links: footerLinks.value.legal },
])
</script>

<template>
  <footer class="border-t border-border bg-surface">
    <div v-if="newsletter" class="border-b border-border">
      <div class="container-site flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-md">
          <h2 class="text-lg font-bold text-fg">{{ newsletter.heading || 'Get our news' }}</h2>
          <p v-if="newsletter.text" class="mt-1 text-sm text-muted">{{ newsletter.text }}</p>
        </div>
        <div class="w-full lg:max-w-md"><NewsletterSignup source="footer" /></div>
      </div>
    </div>
    <div v-if="variant === 'columns'" class="container-site py-14">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <NuxtLink to="/"><SiteBrand size="sm" /></NuxtLink>
          <p class="mt-4 max-w-sm text-sm leading-relaxed text-muted">{{ brand.description }}</p>
          <div class="mt-5 space-y-1.5 text-sm text-muted">
            <p>{{ contact.address }}</p>
            <p>
              <a :href="`mailto:${contact.email}`" class="hover:text-primary">{{ contact.email }}</a>
              <template v-for="phone in phones" :key="phone">
                ·
                <a :href="telUrl(phone)" class="whitespace-nowrap hover:text-primary">{{ phone }}</a>
              </template>
            </p>
          </div>
        </div>
        <div v-for="col in columns" :key="col.title" class="lg:col-span-2">
          <h3 class="text-sm font-semibold tracking-wider text-fg uppercase">{{ col.title }}</h3>
          <ul class="mt-4 space-y-2.5 pointer-coarse:mt-2 pointer-coarse:space-y-0">
            <li v-for="link in col.links" :key="link.label">
              <NuxtLink :to="link.to" class="tap-target text-sm text-muted transition hover:text-primary">{{
                link.label
              }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
      <div
        class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted sm:flex-row"
      >
        <p>&copy; {{ year }} {{ siteName }}. All rights reserved.</p>
        <div class="flex flex-wrap gap-4">
          <button v-if="needsConsent" type="button" class="tap-target hover:text-primary" @click="reopen">
            Cookie settings
          </button>
          <a
            v-for="s in socials"
            :key="s.name"
            :href="s.url"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-primary"
            >{{ s.name }}</a
          >
        </div>
      </div>
    </div>

    <div
      v-else
      class="container-site flex flex-col items-center justify-between gap-4 py-8 text-sm text-muted sm:flex-row"
    >
      <p>&copy; {{ year }} {{ siteName }} · {{ contact.address }}</p>
      <div class="flex flex-wrap gap-5">
        <button v-if="needsConsent" type="button" class="tap-target hover:text-primary" @click="reopen">
          Cookie settings
        </button>
        <NuxtLink
          v-for="link in footerLinks.legal"
          :key="link.label"
          :to="link.to"
          class="tap-target hover:text-primary"
          >{{ link.label }}</NuxtLink
        >
        <a
          v-for="s in socials"
          :key="s.name"
          :href="s.url"
          target="_blank"
          rel="noopener noreferrer"
          class="tap-target hover:text-primary"
          >{{ s.name }}</a
        >
      </div>
    </div>
  </footer>
</template>
