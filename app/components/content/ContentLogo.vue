<!-- app/components/content/ContentLogo.vue -->
<!-- One client or partner logo, at a set height. "mono" draws the logo in the text colour (the
     upload is used as a stencil, so it needs a see-through background) and turns it the brand
     colour on hover; "original" keeps its colours, softened until hovered. `hidden` is for the
     repeated copies in a moving strip: not read out and not reachable with Tab. With no picture, the
     name is shown in bold, at the same three sizes (a client without a logo yet, or a strip of words). -->
<script setup lang="ts">
import type { LogoItem } from '#shared/types/site'

// quiet: a name drawn as softly as the logos around it.
const props = defineProps<{ item: LogoItem; tone?: 'mono' | 'original'; hidden?: boolean; quiet?: boolean }>()

const HEIGHTS = { small: 24, medium: 34, large: 44 } as const
const NAME_SIZES = { small: 'text-base', medium: 'text-xl', large: 'text-2xl' } as const
const height = computed(() => HEIGHTS[props.item.size ?? 'medium'])
const width = computed(() => {
  const { width: w, height: h } = props.item.image ?? {}
  return w && h ? Math.round((height.value * w) / h) : undefined
})
// The stencil needs a known width; without one the logo is drawn as a picture instead.
const stencil = computed(() => props.tone !== 'original' && width.value !== undefined)
const label = computed(() => (props.hidden ? undefined : props.item.name))
</script>

<template>
  <component
    :is="item.url ? 'a' : 'span'"
    :href="item.url"
    :target="item.url ? '_blank' : undefined"
    :rel="item.url ? 'noopener' : undefined"
    :tabindex="item.url && hidden ? -1 : undefined"
    :aria-label="item.url && label ? `${label} (opens in a new tab)` : undefined"
    class="logo block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
  >
    <span
      v-if="!item.image"
      class="name block font-heading font-semibold whitespace-nowrap text-fg"
      :class="[NAME_SIZES[item.size ?? 'medium'], { quiet }]"
      >{{ item.name }}</span
    >
    <span
      v-else-if="stencil"
      :role="item.url || hidden ? undefined : 'img'"
      :aria-label="item.url ? undefined : label"
      class="stencil block text-fg"
      :style="{ '--src': `url(${JSON.stringify(item.image.src)})`, width: `${width}px`, height: `${height}px` }"
    />
    <img
      v-else
      :src="item.image.src"
      :alt="item.url ? '' : (label ?? '')"
      :width="width"
      :height="height"
      :style="{ height: `${height}px` }"
      loading="lazy"
      decoding="async"
      class="picture block w-auto max-w-none"
      :class="tone === 'original' ? 'soft' : 'ink'"
    />
  </component>
</template>

<style scoped>
.stencil {
  background: currentColor;
  -webkit-mask: var(--src) center / contain no-repeat;
  mask: var(--src) center / contain no-repeat;
  opacity: 0.62;
  transition:
    opacity 0.25s,
    color 0.25s;
}
.name {
  transition:
    opacity 0.25s,
    color 0.25s;
}
.name.quiet {
  opacity: 0.62;
}
.logo:is(:hover, :focus-visible) .name {
  opacity: 1;
  color: var(--ds-primary);
}
.logo:is(:hover, :focus-visible) .stencil {
  opacity: 1;
  color: var(--ds-primary);
}
.picture {
  transition:
    opacity 0.25s,
    filter 0.25s;
}
.soft {
  opacity: 0.72;
  filter: grayscale(1);
}
/* Fallback for "mono" without a known size: black (white in dark mode) from any see-through logo. */
.ink {
  opacity: 0.62;
  filter: brightness(0);
}
.dark .ink {
  filter: brightness(0) invert(1);
}
.logo:is(:hover, :focus-visible) .picture {
  opacity: 1;
  filter: none;
}
</style>
