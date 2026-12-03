<!-- app/components/decorations/FlagRibbon.vue -->
<!-- Kenyan flag stripe across the top of the page (Madaraka, Mashujaa, Jamhuri Day).
     Flag colours are fixed by law, so this is the one place raw colours are allowed.
     Editors only choose the thickness. -->
<script setup lang="ts">
import type { DecorationOptions } from '#shared/types/site'
import { ribbonHeight } from '#shared/utils/decoration'

const props = defineProps<{ options?: DecorationOptions }>()
const height = computed(() => `${ribbonHeight(props.options)}px`)
</script>

<template>
  <div class="flag-ribbon" :style="{ height }" aria-hidden="true">
    <span style="background: #000000" />
    <span style="background: #ffffff" />
    <span style="background: #bb0000" />
    <span style="background: #ffffff" />
    <span style="background: #006600" />
  </div>
</template>

<style scoped>
.flag-ribbon {
  display: flex;
  flex-direction: column;
  height: 10px;
  width: 100%;
}
.flag-ribbon span {
  flex: 3;
}
.flag-ribbon span:nth-child(2),
.flag-ribbon span:nth-child(4) {
  flex: 1;
}
</style>
