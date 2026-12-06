<!-- app/components/work/WorkCard.vue -->
<!-- One case study as a card: screenshot, client and industry, the headline, up to three facts.
     Used on /work, under a case study (related work) and in the Case studies block. -->
<script setup lang="ts">
import type { CaseStudySummary } from '#shared/types/site'

withDefaults(defineProps<{ caseStudy: CaseStudySummary; as?: 'h2' | 'h3' }>(), { as: 'h3' })
</script>

<template>
  <NuxtLink :to="`/work/${caseStudy.slug}`" class="group block">
    <div class="aspect-[16/10] overflow-hidden rounded-card border border-border bg-surface">
      <SiteImage
        v-if="caseStudy.cover"
        :image="caseStudy.cover"
        sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
        loading="lazy"
        class="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <!-- No screenshot yet: the client's name, set like a title page. -->
      <div
        v-else
        class="grid size-full place-items-center p-6 text-center font-heading text-xl font-semibold text-muted"
      >
        {{ caseStudy.client }}
      </div>
    </div>
    <p class="mt-4 text-xs font-semibold tracking-wider text-muted uppercase">
      {{ caseStudy.client }} · {{ caseStudy.industry }}
    </p>
    <component
      :is="as"
      class="mt-1 font-heading text-xl leading-snug font-semibold text-fg transition-colors group-hover:text-primary"
    >
      {{ caseStudy.title }}
    </component>
    <ul v-if="caseStudy.facts.length" class="mt-3 flex flex-wrap gap-2">
      <li
        v-for="fact in caseStudy.facts.slice(0, 3)"
        :key="fact.label"
        class="rounded-full bg-primary/10 px-3 py-1 text-xs text-fg"
      >
        <strong v-if="fact.value" class="font-semibold">{{ fact.value }}</strong> {{ fact.label }}
      </li>
    </ul>
  </NuxtLink>
</template>
