// app/components/blocks/registry.ts
// Block type (from the CMS) → Vue component. Lazy-loaded, so a page only downloads the blocks it uses.
// Adding a block = one component + one Payload block config + one line here.
import type { BlockType } from '#shared/types/site'
import type { Component } from 'vue'

export const blockRegistry = {
  hero: defineAsyncComponent(() => import('./BlockHero.vue')),
  features: defineAsyncComponent(() => import('./BlockFeatures.vue')),
  stats: defineAsyncComponent(() => import('./BlockStats.vue')),
  testimonials: defineAsyncComponent(() => import('./BlockTestimonials.vue')),
  cta: defineAsyncComponent(() => import('./BlockCta.vue')),
  richText: defineAsyncComponent(() => import('./BlockRichText.vue')),
  team: defineAsyncComponent(() => import('./BlockTeam.vue')),
  faq: defineAsyncComponent(() => import('./BlockFaq.vue')),
  contact: defineAsyncComponent(() => import('./BlockContact.vue')),
  imageBanner: defineAsyncComponent(() => import('./BlockImageBanner.vue')),
  countdown: defineAsyncComponent(() => import('./BlockCountdown.vue')),
  form: defineAsyncComponent(() => import('./BlockForm.vue')),
  newsletter: defineAsyncComponent(() => import('./BlockNewsletter.vue')),
  caseStudies: defineAsyncComponent(() => import('./BlockCaseStudies.vue')),
  services: defineAsyncComponent(() => import('./BlockServices.vue')),
  posts: defineAsyncComponent(() => import('./BlockPosts.vue')),
} satisfies Record<BlockType, Component>
