<!-- app/components/content/DeadlineMonth.vue -->
<!-- One month of tax deadlines (used by BlockTaxDeadlines): a row per date, with every deadline
     that falls on it. A date that moved off a weekend or holiday says where it came from. -->
<script setup lang="ts">
import { formatDay, type DueDate } from '#shared/utils/deadlines'

defineProps<{
  label: string
  days: { date: string; items: (DueDate & { showText?: boolean })[] }[]
  as?: 'h2' | 'h3'
}>()
const parts = (iso: string) => formatDay(iso).split(' ') // ["Wed", "9", "Dec"]
/** When every deadline on a date moved from the same day, say so once, under them all. */
const sharedMove = (items: DueDate[]) =>
  items.every((i) => i.movedFrom && i.movedFrom === items[0]!.movedFrom) ? items[0]!.movedFrom : undefined
</script>

<template>
  <section>
    <component :is="as || 'h3'" class="font-heading text-2xl font-semibold text-fg">{{ label }}</component>
    <ul class="mt-3">
      <li v-for="day in days" :key="day.date" class="day">
        <p class="date" aria-hidden="true">
          <span class="wd">{{ parts(day.date)[0] }}</span>
          <span class="dn">{{ parts(day.date)[1] }}</span>
        </p>
        <div class="min-w-0">
          <p class="sr-only">{{ formatDay(day.date, { year: true }) }}</p>
          <div v-for="item in day.items" :key="item.title" class="item">
            <p class="text-fg">
              <b>{{ item.title }}</b>
              <span v-if="item.period" class="text-muted"> for {{ item.period }}</span>
            </p>
            <p v-if="item.text && item.showText !== false" class="mt-1 text-sm text-muted">{{ item.text }}</p>
            <p v-if="item.movedFrom && !sharedMove(day.items)" class="mt-1 text-sm text-muted">
              Brought forward from {{ formatDay(item.movedFrom) }}.
            </p>
            <NuxtLink v-if="item.link" :to="item.link.to" class="mt-1 inline-block text-sm font-medium text-primary">
              {{ item.link.label }}
            </NuxtLink>
          </div>
          <p v-if="sharedMove(day.items)" class="moved mt-3 text-sm text-muted">
            Brought forward from {{ formatDay(sharedMove(day.items)!) }}, not a working day.
          </p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.day {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  gap: 1rem;
  padding-block: 1rem;
  border-top: 1px solid var(--ds-border);
}
.date {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}
.wd {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ds-muted);
}
.dn {
  margin-top: 0.3rem;
  font-family: var(--ds-font-heading);
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--ds-fg);
  font-variant-numeric: tabular-nums;
}
.item + .item {
  margin-top: 0.85rem;
}
</style>
