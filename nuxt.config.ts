// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: [
    '@nuxtjs/supabase',
    'nuxt-directus-sdk',
  ],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
    build: {
      rolldownOptions: {
        
      },
    },
  },

  supabase: {
    redirect: false,
    url: process.env.SUPABASE_URL || process.env.NUXT_PUBLIC_SUPABASE_URL,
    key: process.env.SUPABASE_KEY || process.env.NUXT_PUBLIC_SUPABASE_KEY,
  },

  directus: {
    url: process.env.NUXT_DIRECTUS_URL || process.env.NUXT_PUBLIC_DIRECTUS_URL || 'http://directus:8055',
  },

  runtimeConfig: {
    apiBaseUrl: 'http://vuelab-api:4000',
    supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY || process.env.NUXT_SUPABASE_SECRET_KEY || '',
    directusUrl: process.env.NUXT_DIRECTUS_URL || 'http://directus:8055',
    public: {
      siteName: 'Acme Digital',
      siteUrl: 'http://localhost:3000',
      apiBase: '/api',
      directusUrl: process.env.NUXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055',
    },
  },

  app: {
    head: {
      titleTemplate: '%s | Acme Digital',
      title: 'Home',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Modern web solutions and digital strategy built to scale your business.',
        },
      ],
      script: [
        {
          tagPosition: 'head',
          innerHTML: `
            (function() {
              try {
                var saved = localStorage.getItem('theme');
                var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (saved === 'dark' || (!saved && prefersDark)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();
          `,
        },
      ],
    },
  },
})