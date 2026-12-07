// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  // modules/fonts.ts: copies the approved fonts into the build, so pages never load fonts from elsewhere.
  modules: ['@nuxt/eslint', './modules/fonts'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  // Components are named by file name only (blocks/BlockHero.vue → <BlockHero>), and only .vue files
  // count, so helpers like blocks/registry.ts stay out of the component list.
  components: [{ path: '~/components', extensions: ['.vue'], pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
  },

  // Page changes inside the site cross-fade (View Transitions, where the browser supports them).
  // Off with "reduce motion" (Nuxt) and when the theme's motion is "none" (main.css).
  experimental: { viewTransition: true },

  // Scripts, styles, fonts and icons are stored gzip- and brotli-compressed at build time and
  // served that way, so no CPU or memory is spent compressing them for each visitor.
  nitro: { compressPublicAssets: { gzip: true, brotli: true } },

  hooks: {
    // Less to download on mobile data. Blocks start their scripts only when scrolled near
    // (blocks/registry.ts), so their code is fetched then instead of with the page; and code for
    // other pages is fetched when it is needed, not guessed in advance on every page load.
    'build:manifest'(manifest) {
      for (const [key, chunk] of Object.entries(manifest)) {
        if (/components\/blocks\/Block\w+\.vue$/.test(key)) chunk.preload = false
        chunk.prefetch = false
      }
    },
  },

  runtimeConfig: {
    apiBaseUrl: 'http://vuelab-api:4000',
    // Unlocks ?preset= / ?campaign= / ?at= previews in production. Empty = previews off.
    previewToken: '', // NUXT_PREVIEW_TOKEN
    previewSecret: '', // NUXT_PREVIEW_SECRET: verifies signed preview links from the CMS
    // Where content comes from: 'mock' (server/data JSON) or 'payload' (the CMS).
    contentSource: 'mock', // NUXT_CONTENT_SOURCE
    cmsUrl: '', // NUXT_CMS_URL — how this server reaches Payload, e.g. http://cms:3200
    cmsPublicUrl: '', // NUXT_CMS_PUBLIC_URL — how browsers reach media, e.g. https://cms.example.co.ke
    revalidateSecret: '', // NUXT_REVALIDATE_SECRET — must match REVALIDATE_SECRET in cms/.env
    cmsApiSecret: '', // NUXT_CMS_API_SECRET — must match SITE_API_SECRET in cms/.env (form posts, signups)
    turnstileSecret: '', // NUXT_TURNSTILE_SECRET — optional Cloudflare Turnstile spam check
    redisUrl: '', // NUXT_REDIS_URL — shared cache, e.g. redis://127.0.0.1:6381
    public: {
      siteUrl: 'http://localhost:3000',
      apiBase: '/api',
      // false on staging (NUXT_PUBLIC_INDEXABLE=false): robots.txt, meta tags and headers all say "noindex".
      indexable: true,
      turnstileSiteKey: '', // NUXT_PUBLIC_TURNSTILE_SITE_KEY — shows the Turnstile widget on forms
      // Visit counts without cookies (no consent banner needed). Both empty = off.
      umamiSrc: '', // NUXT_PUBLIC_UMAMI_SRC, e.g. https://stats.example.co.ke/script.js
      umamiWebsiteId: '', // NUXT_PUBLIC_UMAMI_WEBSITE_ID
    },
  },

  app: {
    head: {
      // Title template and description come from site settings (app/plugins/site.ts), not from here.
      htmlAttrs: { lang: 'en' },
      meta: [{ charset: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      script: [
        {
          // Runs before first paint on every page, including error pages:
          // applies the saved/system colour scheme (no flash) and marks JS as available
          // so scroll-reveal animations may hide content below the fold.
          tagPosition: 'head',
          innerHTML: `(function(){try{var d=document.documentElement;d.classList.add('js');var s=localStorage.getItem('theme');var p=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;d.classList.toggle('dark',s==='dark'||(!s&&p));}catch(e){}})();`,
        },
      ],
    },
  },
})
