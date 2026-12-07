<!-- app/components/blocks/BlockTaxDeadlines.vue -->
<!-- The next KRA and payroll due dates, worked out from the rules in Settings → Tax tools.
     The next date sits in a card with a day count and an "Add to my calendar" link (.ics file);
     then month by month, the first three open and the rest behind "Show more months". -->
<script setup lang="ts">
import type { TaxDeadlinesBlock } from '#shared/types/site'
import { dueDates, formatDay, monthName, type DueDate } from '#shared/utils/deadlines'

const props = defineProps<{ block: TaxDeadlinesBlock; first?: boolean }>()
const { data: tools } = await useFetch('/api/tax-tools', { key: 'tax-tools' })

const OPEN_MONTHS = 3
const dates = computed(() =>
  tools.value ? dueDates(tools.value.deadlines, tools.value.today, props.block.months || 12, tools.value.holidays) : [],
)

// `showText`: a deadline's description shows the first time it appears, not every month.
interface Day {
  date: string
  items: (DueDate & { showText?: boolean })[]
}
interface Month {
  key: string
  label: string
  days: Day[]
}
const months = computed(() => {
  const out: Month[] = []
  const seen = new Set<string>()
  for (const due of dates.value) {
    const d = { ...due, showText: !seen.has(due.title) }
    seen.add(due.title)
    const key = d.date.slice(0, 7)
    let month = out.at(-1)
    if (month?.key !== key) {
      const [y, m] = key.split('-').map(Number) as [number, number]
      month = { key, label: `${monthName(m)} ${y}`, days: [] }
      out.push(month)
    }
    const day = month.days.at(-1)
    if (day?.date === d.date) day.items.push(d)
    else month.days.push({ date: d.date, items: [d] })
  }
  return out
})
const next = computed(() => months.value[0]?.days[0])
const daysToNext = computed(() =>
  next.value && tools.value ? Math.round((Date.parse(next.value.date) - Date.parse(tools.value.today)) / 864e5) : 0,
)
const countdown = computed(() =>
  daysToNext.value === 0 ? 'Due today' : daysToNext.value === 1 ? 'Due tomorrow' : `In ${daysToNext.value} days`,
)
const heading = computed(() => props.block.heading || 'Tax deadlines')
const sub = computed(() => (props.first ? 'h2' : 'h3'))
</script>

<template>
  <BlockSection v-if="next" :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="heading" :text="block.text" :as="first ? 'h1' : 'h2'" />

    <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <!-- Next due -->
      <div>
        <div class="card p-6 sm:p-8 lg:sticky lg:top-24">
          <p class="eyebrow">Next due · {{ countdown }}</p>
          <p class="mt-3 font-heading text-4xl font-bold tracking-tight text-fg">
            {{ formatDay(next.date, { year: true }) }}
          </p>
          <ul class="mt-5 space-y-2 text-fg">
            <li v-for="item in next.items" :key="item.title">
              <b>{{ item.title }}</b>
              <span v-if="item.period" class="text-muted"> for {{ item.period }}</span>
            </li>
          </ul>
          <div class="mt-7 flex flex-wrap gap-3">
            <a href="/tax-deadlines.ics" download class="btn btn-primary">Add to my calendar</a>
            <NuxtLink v-if="block.link" :to="block.link.to" class="btn btn-secondary">{{ block.link.label }}</NuxtLink>
          </div>
          <p class="mt-5 text-xs text-muted">
            The calendar file has the next 12 months. Dates on a weekend or public holiday are shown on the working day
            before. Check KRA's notices for one-off changes.
          </p>
        </div>
      </div>

      <!-- Month by month -->
      <div>
        <DeadlineMonth
          v-for="(month, i) in months.slice(0, OPEN_MONTHS)"
          :key="month.key"
          :label="month.label"
          :days="month.days"
          :as="sub"
          :class="i > 0 && 'mt-10'"
        />
        <details v-if="months.length > OPEN_MONTHS" class="more mt-10">
          <summary class="btn btn-secondary">Show {{ months.length - OPEN_MONTHS }} more months</summary>
          <DeadlineMonth
            v-for="month in months.slice(OPEN_MONTHS)"
            :key="month.key"
            :label="month.label"
            :days="month.days"
            :as="sub"
            class="mt-10"
          />
        </details>
      </div>
    </div>
  </BlockSection>
</template>

<style scoped>
.more > summary {
  list-style: none;
  cursor: pointer;
}
.more > summary::-webkit-details-marker {
  display: none;
}
.more[open] > summary {
  display: none;
}
</style>
