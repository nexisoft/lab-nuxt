<!-- app/components/site/SiteHeader.vue -->
<!--
  Navbar. Layout and behaviour come from the CMS (site settings / preset):
    layouts:  simple · centered · split · minimal
    options:  transparent over an image hero · sticky · shrink on scroll · top bar ·
              mobile menu style (dropdown · drawer · fullscreen)

  How the transparent mode works without layout jumps: the <header> is a fixed-height frame
  (its height never changes). When it overlays a hero it gets an equal negative bottom margin,
  so the hero slides underneath it. Shrinking only changes the inner bar, never the frame.
-->
<script setup lang="ts">
const route = useRoute()
const { site, nav, cta } = useSite()

const variant = computed(() => site.value.header)
const options = computed(() => site.value.navbar)
const heroOverlay = useState('hero-overlay', () => false)
const scrolled = useScrolled(12)
const menuOpen = ref(false)

watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
)

/** Frame height per layout (px). Centered has a second row for the menu. */
const frameHeight = computed(() => (variant.value === 'centered' ? 108 : 64))
const overlay = computed(() => options.value.transparent && heroOverlay.value)
const solid = computed(
  () => !overlay.value || scrolled.value || (menuOpen.value && options.value.mobileMenu === 'dropdown'),
)
const shrunk = computed(() => options.value.shrinkOnScroll && scrolled.value)
const rowHeight = computed(() => (shrunk.value ? 'h-12' : 'h-16'))

// Split layout: half the links left of the logo, half right.
const half = computed(() => Math.ceil(nav.value.length / 2))
const leftLinks = computed(() => nav.value.slice(0, half.value))
const rightLinks = computed(() => nav.value.slice(half.value))
</script>

<template>
  <SiteTopBar v-if="options.topBar" />
  <header
    class="site-header pointer-events-none top-0 z-40"
    :class="options.sticky ? 'sticky' : 'relative'"
    :style="{ height: `${frameHeight}px`, marginBottom: overlay ? `-${frameHeight}px` : undefined }"
  >
    <div
      class="pointer-events-auto relative transition-[background-color,border-color,box-shadow,color] duration-300"
      :class="
        solid ? 'border-b border-border bg-bg/90 text-fg backdrop-blur-md' : 'border-b border-transparent text-white'
      "
    >
      <!-- The full menu shows from 1024px; narrower screens (phones and tablets) use the menu button,
           so a long menu never squeezes the logo or pushes the button off the edge. -->
      <!-- simple: logo | links | actions -->
      <div
        v-if="variant === 'simple'"
        class="container-site flex items-center justify-between gap-4 transition-[height]"
        :class="rowHeight"
      >
        <NuxtLink to="/" class="tap-target"><SiteBrand :inverted="!solid" /></NuxtLink>
        <nav class="hidden lg:block" aria-label="Main navigation"><SiteNavLinks :items="nav" /></nav>
        <div class="flex items-center gap-2">
          <SiteSearchButton v-if="options.search" :class="!solid && '!border-white/30 !text-white'" />
          <SiteThemeToggle :class="!solid && '!border-white/30 !text-white'" />
          <NuxtLink :to="cta.to" class="btn btn-primary hidden !px-4 !py-2 sm:inline-flex">{{ cta.label }}</NuxtLink>
          <SiteMenuButton class="lg:hidden" :open="menuOpen" @toggle="menuOpen = !menuOpen" />
        </div>
      </div>

      <!-- split: links | logo | links -->
      <div
        v-else-if="variant === 'split'"
        class="container-site grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-[height]"
        :class="rowHeight"
      >
        <nav class="hidden lg:block" aria-label="Main navigation (left)">
          <SiteNavLinks :items="leftLinks" align="end" underline />
        </nav>
        <span class="lg:hidden" />
        <NuxtLink to="/" class="tap-target"><SiteBrand :inverted="!solid" /></NuxtLink>
        <div class="flex items-center justify-end gap-6">
          <nav class="hidden lg:block" aria-label="Main navigation (right)">
            <SiteNavLinks :items="rightLinks" underline />
          </nav>
          <div class="flex items-center gap-2">
            <SiteSearchButton v-if="options.search" :class="!solid && '!border-white/30 !text-white'" />
            <SiteThemeToggle :class="!solid && '!border-white/30 !text-white'" />
            <SiteMenuButton class="lg:hidden" :open="menuOpen" @toggle="menuOpen = !menuOpen" />
          </div>
        </div>
      </div>

      <!-- minimal: logo | actions + menu button on every screen size -->
      <div
        v-else-if="variant === 'minimal'"
        class="container-site flex items-center justify-between gap-4 transition-[height]"
        :class="rowHeight"
      >
        <NuxtLink to="/" class="tap-target"><SiteBrand :inverted="!solid" /></NuxtLink>
        <div class="flex items-center gap-2">
          <NuxtLink :to="cta.to" class="btn btn-primary hidden !px-4 !py-2 sm:inline-flex">{{ cta.label }}</NuxtLink>
          <SiteSearchButton v-if="options.search" :class="!solid && '!border-white/30 !text-white'" />
          <SiteThemeToggle :class="!solid && '!border-white/30 !text-white'" />
          <SiteMenuButton :open="menuOpen" @toggle="menuOpen = !menuOpen" />
        </div>
      </div>

      <!-- centered: menu button | logo | search and toggle, links underneath -->
      <div v-else class="container-site">
        <div class="grid grid-cols-[1fr_auto_1fr] items-center transition-[height]" :class="rowHeight">
          <SiteMenuButton class="justify-self-start lg:invisible" :open="menuOpen" @toggle="menuOpen = !menuOpen" />
          <NuxtLink to="/" class="tap-target"><SiteBrand :inverted="!solid" /></NuxtLink>
          <div class="flex items-center justify-end gap-2">
            <SiteSearchButton v-if="options.search" :class="!solid && '!border-white/30 !text-white'" />
            <SiteThemeToggle :class="!solid && '!border-white/30 !text-white'" />
          </div>
        </div>
        <nav class="hidden items-center justify-center gap-8 pb-3 lg:flex" aria-label="Main navigation">
          <SiteNavLinks :items="nav" underline />
          <NuxtLink :to="cta.to" class="text-sm font-semibold" :class="solid ? 'text-primary' : ''"
            >{{ cta.label }} &rarr;</NuxtLink
          >
        </nav>
      </div>

      <SiteMobileMenu
        class="absolute inset-x-0 top-full"
        :open="menuOpen"
        :variant="options.mobileMenu"
        @close="menuOpen = false"
      />
      <!-- A campaign's string lights hang from the menu, and give way to the open menu. -->
      <LazyStringLights v-if="site.lights && !menuOpen" />
    </div>
  </header>
</template>
