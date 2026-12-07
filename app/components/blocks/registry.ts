// app/components/blocks/registry.ts
// Block type (from the CMS) → Vue component. Lazy-loaded, so a page only downloads the blocks it uses.
// Adding a block = one component + one Payload block config + one line here.
//
// Lazy hydration: the server sends every block as finished HTML, but a block's script only runs
// (sliders start, forms and buttons work) when it comes within 300px of the screen. A long page
// does less work on load; what is on screen is ready as soon as the page loads. Pages opened
// from inside the site render normally.
import type { BlockType } from '#shared/types/site'
import type { Component } from 'vue'
import { hydrateOnVisible } from 'vue'

const block = (loader: () => Promise<Component | { default: Component }>) =>
  defineAsyncComponent({ loader, hydrate: hydrateOnVisible({ rootMargin: '300px' }) })

export const blockRegistry = {
  hero: block(() => import('./BlockHero.vue')),
  features: block(() => import('./BlockFeatures.vue')),
  stats: block(() => import('./BlockStats.vue')),
  testimonials: block(() => import('./BlockTestimonials.vue')),
  cta: block(() => import('./BlockCta.vue')),
  richText: block(() => import('./BlockRichText.vue')),
  team: block(() => import('./BlockTeam.vue')),
  faq: block(() => import('./BlockFaq.vue')),
  contact: block(() => import('./BlockContact.vue')),
  imageBanner: block(() => import('./BlockImageBanner.vue')),
  countdown: block(() => import('./BlockCountdown.vue')),
  form: block(() => import('./BlockForm.vue')),
  newsletter: block(() => import('./BlockNewsletter.vue')),
  caseStudies: block(() => import('./BlockCaseStudies.vue')),
  services: block(() => import('./BlockServices.vue')),
  posts: block(() => import('./BlockPosts.vue')),
  products: block(() => import('./BlockProducts.vue')),
  logos: block(() => import('./BlockLogos.vue')),
  divider: block(() => import('./BlockDivider.vue')),
  payeCalculator: block(() => import('./BlockPayeCalculator.vue')),
  taxDeadlines: block(() => import('./BlockTaxDeadlines.vue')),
} satisfies Record<BlockType, Component>
