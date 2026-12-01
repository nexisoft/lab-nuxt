<!-- app/components/blocks/BlockRenderer.vue -->
<script setup lang="ts">
import type { Block, BlockType } from '#shared/types/site'
import type { Component } from 'vue'
import { blockRegistry } from './registry'

defineProps<{ blocks: Block[] }>()
// Each block component checks its own props; the renderer only needs "type → component".
const registry: Record<BlockType, Component> = blockRegistry
const isDev = import.meta.dev
</script>

<template>
  <template v-for="(block, index) in blocks" :key="block.id">
    <component :is="registry[block.type]" v-if="registry[block.type]" :block="block" :first="index === 0" />
    <!-- Unknown block types are skipped in production and flagged in development. -->
    <p v-else-if="isDev" class="container-site py-4 text-sm text-accent">
      Unknown block type: {{ (block as Block).type }}
    </p>
  </template>
</template>
