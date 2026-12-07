<!-- app/components/site/SiteBrand.vue -->
<!--
  Logo: the uploaded logo (or a campaign's seasonal one), else a letter mark in the brand colour.
  A campaign can add an accessory on top (Santa hat, flag pin ...).
  `inverted` = on a transparent navbar over a photo: white text and the light logo.
-->
<script setup lang="ts">
const props = withDefaults(defineProps<{ size?: 'sm' | 'md'; inverted?: boolean }>(), { size: 'md', inverted: false })
const { site, siteName } = useSite()

const logo = computed(() => site.value.logo)
const markHeight = computed(() => (props.size === 'sm' ? 32 : 36))
const showName = computed(() => !logo.value.image || logo.value.showName)
// The logo links home and takes its name from here: the image says the name only when the name
// is not also written next to it.
const alt = computed(() => (showName.value ? '' : siteName.value))
</script>

<template>
  <span class="flex items-center gap-2.5 font-bold tracking-tight" :class="inverted ? 'text-white' : 'text-fg'">
    <span class="relative inline-flex shrink-0" :style="{ '--mark-h': `${markHeight}px`, height: `${markHeight}px` }">
      <template v-if="logo.image">
        <!-- Over a photo: the light logo if there is one. Otherwise light/dark logo follows the colour mode. -->
        <img
          v-if="inverted && logo.imageOnDark"
          :src="logo.imageOnDark.src"
          :alt="alt"
          class="h-full w-auto max-w-44 object-contain"
        />
        <template v-else>
          <img
            :src="logo.image.src"
            :alt="alt"
            class="h-full w-auto max-w-44 object-contain"
            :class="logo.imageOnDark && 'dark:hidden'"
          />
          <img
            v-if="logo.imageOnDark"
            :src="logo.imageOnDark.src"
            alt=""
            class="hidden h-full w-auto max-w-44 object-contain dark:block"
          />
        </template>
      </template>
      <span
        v-else
        class="flex aspect-square h-full items-center justify-center rounded-btn bg-primary text-sm font-extrabold text-primary-fg"
        aria-hidden="true"
      >
        {{ siteName.charAt(0) }}
      </span>
      <LogoAccessory v-if="logo.accessory" :accessory="logo.accessory" />
    </span>
    <span v-if="showName" class="font-heading text-lg">{{ siteName }}</span>
  </span>
</template>
