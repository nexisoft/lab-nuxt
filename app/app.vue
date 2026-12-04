<!-- app/app.vue -->
<script setup lang="ts">
import { siteConfig } from '~/config/site'

interface SiteSettings {
  effect?: string | null
  effect_intensity?: string | null
  theme?: string | null
  accent_color?: string | null
  announcement_bar?: string | null
}

const config = useRuntimeConfig()
const brandName = computed<string>(() => String(config.public.siteName || siteConfig.brand.name))

const directusUrl = computed<string>(() =>
  String(config.public.directusUrl || 'http://localhost:8055').replace(/\/+$/, '')
)

const sharedSettings = useState<SiteSettings>('site-settings', () => ({
  effect: 'none',
  effect_intensity: 'medium',
  theme: 'default',
  accent_color: null,
  announcement_bar: null,
}))

const { data: settings } = await useAsyncData<SiteSettings>(
  'site-settings',
  async () => {
    try {
      const res = await $fetch<{ data?: SiteSettings }>(`${directusUrl.value}/items/site_settings`, {
        query: {
          fields: 'effect,effect_intensity,theme,accent_color,announcement_bar',
        },
      })
      return (
        res?.data ?? {
          effect: 'none',
          effect_intensity: 'medium',
          theme: 'default',
          accent_color: null,
          announcement_bar: null,
        }
      )
    } catch {
      return {
        effect: 'none',
        effect_intensity: 'medium',
        theme: 'default',
        accent_color: null,
        announcement_bar: null,
      }
    }
  },
  {
    server: false,
    default: () => ({
      effect: 'none',
      effect_intensity: 'medium',
      theme: 'default',
      accent_color: null,
      announcement_bar: null,
    }),
  }
)

watchEffect(() => {
  if (settings.value) {
    sharedSettings.value = settings.value
  }
})

const VALID_EFFECTS = ['snow', 'confetti', 'sparkles', 'rain', 'petals', 'embers'] as const
type ValidEffect = (typeof VALID_EFFECTS)[number]

const activeEffect = computed<ValidEffect | 'none'>(() => {
  const val = String(sharedSettings.value?.effect || 'none').toLowerCase().trim()
  return (VALID_EFFECTS as readonly string[]).includes(val) ? (val as ValidEffect) : 'none'
})

const particleCount = computed<number>(() => {
  const val = String(sharedSettings.value?.effect_intensity || 'medium').toLowerCase().trim()
  switch (val) {
    case 'subtle':
      return 15
    case 'light':
      return 25
    case 'heavy':
      return 90
    case 'blizzard':
      return 150
    default:
      return 50
  }
})

const activeTheme = computed<string>(() =>
  String(sharedSettings.value?.theme || 'default').toLowerCase().trim()
)

const accentColor = computed<string>(() => String(sharedSettings.value?.accent_color || '').trim())

const wrapperStyle = computed(() => {
  const styles: Record<string, string> = {}
  if (accentColor.value) {
    styles['--accent-color'] = accentColor.value
  }
  return styles
})

const particles = computed(() =>
  Array.from({ length: particleCount.value }, (_, i) => {
    const isRain = activeEffect.value === 'rain'
    return {
      id: i,
      left: `${(i * 37) % 100}%`,
      delay: `${(i * 0.43) % 8}s`,
      duration: isRain ? `${0.8 + (i % 5) * 0.15}s` : `${6 + (i % 7)}s`,
      size: isRain ? '2px' : `${4 + (i % 6)}px`,
      height: isRain ? `${16 + (i % 10)}px` : `${4 + (i % 6)}px`,
      opacity: 0.35 + (i % 5) * 0.12,
    }
  })
)

onMounted(() => {
  watchEffect(() => {
    const darkThemes = ['dark', 'midnight', 'festive', 'sunset', 'ocean']
    if (darkThemes.includes(activeTheme.value)) {
      document.documentElement.classList.add('dark')
    } else if (activeTheme.value === 'light') {
      document.documentElement.classList.remove('dark')
    }
    document.documentElement.setAttribute('data-site-theme', activeTheme.value)
  })
})

useHead({
  titleTemplate: (titleChunk?: string): string => {
    return titleChunk ? `${titleChunk} | ${brandName.value}` : brandName.value
  },
  script: [
    {
      innerHTML: `
        (function() {
          try {
            const saved = localStorage.getItem('theme');
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (saved === 'dark' || (!saved && prefersDark)) {
              document.documentElement.classList.add('dark');
            } else {
              document.documentElement.classList.remove('dark');
            }
          } catch (e) {}
        })();
      `,
      type: 'text/javascript',
    },
  ],
})
</script>

<template>
  <div class="site-shell min-h-screen transition-colors duration-300" :data-site-theme="activeTheme" :style="wrapperStyle">
    <div
      v-if="sharedSettings?.announcement_bar"
      class="border-b border-sky-500/20 bg-sky-500/10 px-4 py-2 text-center text-xs font-medium text-sky-900 dark:text-sky-200 sm:text-sm"
      :style="
        accentColor
          ? {
              borderColor: `${accentColor}44`,
              backgroundColor: `${accentColor}1F`,
              color: accentColor,
            }
          : undefined
      "
    >
      {{ sharedSettings.announcement_bar }}
    </div>

    <ClientOnly>
      <div
        v-if="activeEffect !== 'none'"
        class="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        aria-hidden="true"
      >
        <span
          v-for="p in particles"
          :key="p.id"
          class="particle"
          :class="`effect-${activeEffect}`"
          :style="{
            left: p.left,
            width: p.size,
            height: p.height,
            opacity: p.opacity,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }"
        />
      </div>
    </ClientOnly>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style scoped>
/* Custom Theme Surfaces (override layout background classes) */
:global(html[data-site-theme='midnight'] .layout-root),
.site-shell[data-site-theme='midnight'] {
  background-color: #060b19 !important;
  color: #f8fafc;
}

:global(html[data-site-theme='festive'] .layout-root),
.site-shell[data-site-theme='festive'] {
  background-color: #071712 !important;
  color: #ecfdf5;
}

:global(html[data-site-theme='sunset'] .layout-root),
.site-shell[data-site-theme='sunset'] {
  background-color: #180c1c !important;
  color: #fdf4ff;
}

:global(html[data-site-theme='ocean'] .layout-root),
.site-shell[data-site-theme='ocean'] {
  background-color: #06181d !important;
  color: #ecfeff;
}

/* Accent Color Utility Hook */
.site-shell :deep(a:hover),
.site-shell :deep(.text-accent) {
  color: var(--accent-color, inherit);
}

/* Particle Base */
.particle {
  position: absolute;
  top: -16px;
  border-radius: 9999px;
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.effect-snow {
  background: white;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.85);
}

.effect-sparkles {
  background: #fde047;
  box-shadow: 0 0 10px rgba(253, 224, 71, 0.95);
}

.effect-confetti {
  border-radius: 2px;
  background: linear-gradient(135deg, #38bdf8, #f472b6, #facc15);
}

.effect-rain {
  border-radius: 9999px;
  background: linear-gradient(to bottom, transparent, rgba(125, 211, 252, 0.85));
  animation-name: rain-fall;
}

.effect-petals {
  border-radius: 60% 40% 60% 40%;
  background: linear-gradient(135deg, #fda4af, #f43f5e);
  box-shadow: 0 0 6px rgba(244, 63, 94, 0.4);
}

.effect-embers {
  top: auto;
  bottom: -16px;
  background: #fb923c;
  box-shadow: 0 0 10px #f97316, 0 0 18px #ea580c;
  animation-name: rise;
}

@keyframes fall {
  0% {
    transform: translateY(-10px) translateX(0) rotate(0deg);
  }
  50% {
    transform: translateY(50vh) translateX(22px) rotate(180deg);
  }
  100% {
    transform: translateY(105vh) translateX(-14px) rotate(360deg);
  }
}

@keyframes rain-fall {
  0% {
    transform: translateY(-20px) translateX(0) rotate(12deg);
  }
  100% {
    transform: translateY(105vh) translateX(-45px) rotate(12deg);
  }
}

@keyframes rise {
  0% {
    transform: translateY(10px) translateX(0) scale(1);
    opacity: 0.9;
  }
  50% {
    transform: translateY(-50vh) translateX(-20px) scale(0.8);
  }
  100% {
    transform: translateY(-105vh) translateX(18px) scale(0.3);
    opacity: 0;
  }
}
</style>