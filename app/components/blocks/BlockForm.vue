<!-- app/components/blocks/BlockForm.vue -->
<!-- Any form an editor built in the CMS (quote request, booking, survey ...). -->
<script setup lang="ts">
import type { FormBlock } from '#shared/types/site'

defineProps<{ block: FormBlock; first?: boolean }>()
</script>

<template>
  <BlockSection :settings="block.settings" :first="first">
    <div class="mx-auto max-w-2xl">
      <BlockHeading
        :eyebrow="block.eyebrow"
        :heading="block.heading"
        :text="block.text"
        center
        :as="first ? 'h1' : 'h2'"
      />
      <div :class="[block.heading && 'mt-10', block.variant !== 'plain' && 'card p-6 sm:p-8']">
        <FormRenderer v-if="block.form" :form="block.form" />
      </div>
    </div>
  </BlockSection>
</template>
