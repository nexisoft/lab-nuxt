<!-- app/components/blocks/BlockPayeCalculator.vue -->
<!-- Kenyan PAYE and take-home pay for a gross monthly salary, with the working shown beside it.
     Rates come from Settings → Tax tools. The figures update as you type and the salary stays on
     the page (it is not put in the address, so analytics and history never see it). Without
     scripts the form reloads the page with ?pay=… instead. -->
<script setup lang="ts">
import type { PayeCalculatorBlock } from '#shared/types/site'
import { formatDay } from '#shared/utils/deadlines'
import { calculatePaye, kes, sortBands } from '#shared/utils/paye'

const props = defineProps<{ block: PayeCalculatorBlock; first?: boolean }>()
const route = useRoute()
const { data: tools } = await useFetch('/api/tax-tools', { key: 'tax-tools' })

const fromQuery = Number(String(route.query.pay ?? '').replace(/[^\d.]/g, ''))
const pay = ref<number | string>(fromQuery > 0 ? Math.round(fromQuery) : 100_000)
const amount = computed(() => {
  const n = Number(pay.value)
  return Number.isFinite(n) && n > 0 ? Math.min(n, 100_000_000) : 0
})
const rates = computed(() => tools.value?.rates)
const result = computed(() => (rates.value ? calculatePaye(amount.value, rates.value) : null))
const bands = computed(() => (rates.value ? sortBands(rates.value.bands) : []))
const uid = useId()

// With scripts the figures are already up to date: the button just takes focus to the result.
const total = ref<HTMLElement>()
const showResult = () => total.value?.focus()
const heading = computed(() => props.block.heading || 'PAYE and take-home pay calculator')
const pct = (n: number) => `${String(n).replace(/\.0+$/, '')}%`
</script>

<template>
  <BlockSection v-if="result && rates" :settings="block.settings" :first="first">
    <BlockHeading :eyebrow="block.eyebrow" :heading="heading" :text="block.text" :as="first ? 'h1' : 'h2'" />

    <div class="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
      <!-- The calculator -->
      <div class="card self-start p-6 sm:p-8">
        <form :action="route.path" method="get" @submit.prevent="showResult">
          <label :for="`${uid}-pay`" class="block font-semibold text-fg">Gross monthly pay (KES)</label>
          <div class="mt-2 flex gap-3">
            <input
              :id="`${uid}-pay`"
              v-model="pay"
              name="pay"
              type="number"
              inputmode="numeric"
              min="0"
              step="1"
              class="field min-w-0 flex-1 text-lg tabular-nums"
              :aria-describedby="`${uid}-help`"
            />
            <button type="submit" class="btn btn-primary shrink-0">Work it out</button>
          </div>
          <p :id="`${uid}-help`" class="mt-2 text-sm text-muted">
            Basic pay plus allowances, before deductions. Worked out on this page; the figure is not saved.
          </p>
        </form>

        <!-- Laid out like a payslip: deductions are plain amounts under their own heading, then a total. -->
        <dl class="mt-8 text-sm tabular-nums">
          <div class="row font-semibold">
            <dt>Gross pay</dt>
            <dd>{{ kes(result.gross) }}</dd>
          </div>
        </dl>
        <p :id="`${uid}-off`" class="mt-5 mb-1 text-xs font-semibold tracking-wider text-muted uppercase">Deductions</p>
        <dl :aria-labelledby="`${uid}-off`" class="text-sm tabular-nums">
          <div class="row">
            <dt>NSSF</dt>
            <dd>{{ kes(result.nssf) }}</dd>
          </div>
          <div class="row">
            <dt>SHIF</dt>
            <dd>{{ kes(result.shif) }}</dd>
          </div>
          <div class="row">
            <dt>Housing Levy</dt>
            <dd>{{ kes(result.housingLevy) }}</dd>
          </div>
          <div class="row">
            <dt>
              PAYE <span class="text-muted">(after {{ kes(rates.personalRelief) }} relief)</span>
            </dt>
            <dd>{{ kes(result.paye) }}</dd>
          </div>
          <div class="row font-semibold">
            <dt>Total deductions</dt>
            <dd>{{ kes(result.gross - result.net) }}</dd>
          </div>
        </dl>
        <dl class="text-sm tabular-nums">
          <div ref="total" class="row total" tabindex="-1" aria-live="polite">
            <dt>Take-home pay</dt>
            <dd>{{ kes(result.net) }}</dd>
          </div>
        </dl>
        <p class="mt-4 text-sm text-muted">
          Your employer also pays {{ kes(result.employer.nssf) }} NSSF and
          {{ kes(result.employer.housingLevy) }} Housing Levy, so you cost
          {{ kes(result.gross + result.employer.total) }} a month.
        </p>
        <div v-if="block.link || block.secondLink" class="mt-6 flex flex-wrap gap-3">
          <NuxtLink v-if="block.link" :to="block.link.to" class="btn btn-primary">{{ block.link.label }}</NuxtLink>
          <NuxtLink v-if="block.secondLink" :to="block.secondLink.to" class="btn btn-secondary">{{
            block.secondLink.label
          }}</NuxtLink>
        </div>
      </div>

      <!-- The working -->
      <div>
        <component :is="first ? 'h2' : 'h3'" class="font-heading text-2xl font-semibold text-fg">
          How it is worked out
        </component>
        <ol class="steps mt-5 space-y-4 text-sm text-muted">
          <li>
            <b class="text-fg">NSSF:</b> {{ pct(rates.nssf.rate) }} of pay up to {{ kes(rates.nssf.lowerLimit) }} (Tier
            I, {{ kes(result.nssfTier1) }}) and of pay from there up to {{ kes(rates.nssf.upperLimit) }} (Tier II,
            {{ kes(result.nssfTier2) }}).
          </li>
          <li>
            <b class="text-fg">SHIF:</b> {{ pct(rates.shif.rate) }} of gross pay{{
              rates.shif.minimum ? `, at least ${kes(rates.shif.minimum)}` : ''
            }}.
          </li>
          <li><b class="text-fg">Housing Levy:</b> {{ pct(rates.housingLevy.rate) }} of gross pay.</li>
          <li>
            <b class="text-fg">Taxable pay:</b> gross pay less
            {{
              [
                rates.deductBeforePaye.nssf && 'NSSF',
                rates.deductBeforePaye.shif && 'SHIF',
                rates.deductBeforePaye.housingLevy && 'the Housing Levy',
              ]
                .filter(Boolean)
                .join(', ')
                .replace(/, ([^,]*)$/, ' and $1') || 'nothing'
            }}: {{ kes(result.taxable) }}.
          </li>
          <li>
            <b class="text-fg">PAYE:</b> each band of taxable pay is taxed at its rate, then
            {{ kes(rates.personalRelief) }} personal relief comes off.
          </li>
        </ol>

        <table class="mt-6 w-full text-left text-sm tabular-nums">
          <caption class="sr-only">
            PAYE bands and the tax on this pay
          </caption>
          <thead class="text-muted">
            <tr>
              <th scope="col" class="py-2 font-medium">Monthly taxable pay</th>
              <th scope="col" class="py-2 font-medium">Rate</th>
              <th scope="col" class="py-2 text-right font-medium">Tax on this pay</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(b, i) in bands" :key="i" class="border-t border-border">
              <td class="py-2 text-fg">
                <template v-if="i === 0">Up to {{ kes(b.upTo ?? 0) }}</template>
                <template v-else-if="b.upTo !== undefined">
                  {{ kes((bands[i - 1]!.upTo ?? 0) + 1) }} – {{ kes(b.upTo) }}
                </template>
                <template v-else>Over {{ kes(bands[i - 1]!.upTo ?? 0) }}</template>
              </td>
              <td class="py-2 text-fg">{{ pct(b.rate) }}</td>
              <td class="py-2 text-right text-fg">{{ result.bands[i] ? kes(result.bands[i]!.tax) : '–' }}</td>
            </tr>
            <tr class="border-t border-border">
              <td colspan="2" class="py-2 text-fg">Less personal relief</td>
              <td class="py-2 text-right text-fg">{{ kes(result.relief) }}</td>
            </tr>
            <tr class="border-t-2 border-fg/20 font-semibold">
              <td colspan="2" class="py-2 text-fg">PAYE</td>
              <td class="py-2 text-right text-fg">{{ kes(result.paye) }}</td>
            </tr>
          </tbody>
        </table>

        <p class="mt-6 text-xs text-muted">
          <template v-if="rates.effectiveFrom"
            >Rates from {{ formatDay(rates.effectiveFrom, { year: true, weekday: false }) }}.
          </template>
          <template v-if="rates.note">{{ rates.note }} </template>
          A guide, rounded to the nearest shilling. It leaves out pension schemes, insurance relief, benefits and other
          deductions.
        </p>
      </div>
    </div>
  </BlockSection>
</template>

<style scoped>
.row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 0.6rem;
  border-top: 1px dashed var(--ds-border);
}
.row dt {
  color: var(--ds-muted);
}
.row dd {
  color: var(--ds-fg);
  text-align: right;
  white-space: nowrap;
}
.total {
  border-top: 2px solid var(--ds-fg);
  padding-top: 0.9rem;
  font-size: 1.125rem;
  font-weight: 700;
}
@media (min-width: 640px) {
  .total {
    font-size: 1.25rem;
  }
}
.total:focus {
  outline: none;
}
.total:focus-visible {
  outline: 2px solid var(--ds-primary);
  outline-offset: 4px;
}
.total dt {
  color: var(--ds-fg);
}
.steps {
  list-style: decimal;
  padding-left: 1.25rem;
}
.steps li::marker {
  color: var(--ds-primary);
  font-weight: 600;
}
</style>
