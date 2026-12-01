<!-- app/components/site/SiteFooter.vue -->
<script setup lang="ts">
// Two layouts chosen in the CMS: "columns" (full footer) and "minimal" (one line).
const { site, brand, siteName, footerLinks, contact, socials } = useSite()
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
    <div v-if="variant === 'columns'" class="container-site py-14">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <NuxtLink to="/" aria-label="Home"><SiteBrand size="sm" /></NuxtLink>
          <p class="mt-4 max-w-sm text-sm leading-relaxed text-muted">{{ brand.description }}</p>
          <div class="mt-5 space-y-1.5 text-sm text-muted">
            <p>{{ contact.address }}</p>
            <p>
              <a :href="`mailto:${contact.email}`" class="hover:text-primary">{{ contact.email }}</a>
              ·
              <a :href="`tel:${contact.phone.replace(/\s/g, '')}`" class="hover:text-primary">{{ contact.phone }}</a>
            </p>
          </div>
        </div>
        <div v-for="col in columns" :key="col.title" class="lg:col-span-2">
          <h3 class="text-sm font-semibold tracking-wider text-fg uppercase">{{ col.title }}</h3>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in col.links" :key="link.label">
              <NuxtLink :to="link.to" class="text-sm text-muted transition hover:text-primary">{{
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
        <NuxtLink v-for="link in footerLinks.legal" :key="link.label" :to="link.to" class="hover:text-primary">{{
          link.label
        }}</NuxtLink>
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
  </footer>
</template>
