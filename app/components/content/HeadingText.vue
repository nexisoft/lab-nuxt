<!-- app/components/content/HeadingText.vue -->
<!-- A heading's text with *starred words* as <em> (shared/utils/emphasis.ts). Plain text only. -->
<script setup lang="ts">
const props = defineProps<{ text?: string }>()
const parts = computed(() => emphasisParts(props.text ?? ''))
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"
    ><em v-if="part.em">{{ part.text }}</em
    ><template v-else>{{ part.text }}</template></template
  >
</template>
