<!-- app/pages/_blocks.vue -->
<!-- Dev-only gallery: every block in every variant, with a preset switcher.
     Used to build blocks and, later, for visual regression tests. 404 in production. -->
<script setup lang="ts">
import type { Block } from '#shared/types/site'

if (!import.meta.dev) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

useSeoMeta({ title: 'Block gallery', robots: 'noindex, nofollow' })
const { site } = useSite()

const presets = ['corporate', 'creative', 'hospitality', 'community']
const campaigns = ['', 'jamhuri-day', 'christmas', 'new-year']
const headers = ['simple', 'centered', 'split', 'minimal']

const items = [
  {
    title: 'Feature one',
    text: 'A short, clear description of a benefit.',
    tag: 'Tag',
    link: { label: 'Learn more', to: '#' },
  },
  {
    title: 'Feature two',
    text: 'Another benefit that matters to the customer.',
    tag: 'Tag',
    meta: 'From KSh 50,000',
    bullets: ['First point', 'Second point'],
  },
  { title: 'Feature three', text: 'A third benefit, kept to one or two lines.', tag: 'Tag' },
]

const slides = [
  {
    id: 'gs1',
    eyebrow: 'Slide 1',
    heading: 'Slider with autoplay and a pause button',
    text: 'Swipe, arrow keys, dots and prev/next all work.',
    cta: { label: 'Primary', to: '#' },
    image: { src: '/samples/coast.svg', alt: '' },
  },
  {
    id: 'gs2',
    eyebrow: 'Slide 2',
    heading: 'Each slide has its own image and button',
    image: { src: '/samples/savanna.svg', alt: '' },
  },
  {
    id: 'gs3',
    eyebrow: 'Slide 3',
    heading: 'Slides can have show-from and show-until dates',
    image: { src: '/samples/city.svg', alt: '' },
  },
]

const blocks: Block[] = [
  { id: 'g-hero-slider', type: 'hero', variant: 'slider', height: 'medium', heading: 'Gallery slider', slides },
  {
    id: 'g-hero-banner',
    type: 'hero',
    variant: 'banner',
    height: 'medium',
    textPosition: 'left',
    overlay: 50,
    eyebrow: 'Hero · banner',
    heading: 'Full-width image, text on the left',
    text: 'Editors pick text position, overlay strength and height.',
    image: { src: '/samples/savanna.svg', alt: '' },
    primaryCta: { label: 'Primary', to: '#' },
    secondaryCta: { label: 'Secondary', to: '#' },
  },
  {
    id: 'g-hero-c',
    type: 'hero',
    variant: 'centered',
    eyebrow: 'Hero · centered',
    heading: 'A headline that says what you do',
    text: 'Supporting text that explains the offer in one sentence.',
    primaryCta: { label: 'Primary', to: '#' },
    secondaryCta: { label: 'Secondary', to: '#' },
  },
  {
    id: 'g-hero-s',
    type: 'hero',
    variant: 'split',
    eyebrow: 'Hero · split',
    heading: 'Split hero with a side panel',
    text: 'Shows an image when one is set, otherwise a panel in theme colours.',
    primaryCta: { label: 'Primary', to: '#' },
  },
  {
    id: 'g-feat-cards',
    type: 'features',
    variant: 'cards',
    columns: 3,
    eyebrow: 'Features · cards',
    heading: 'Card grid',
    items,
  },
  {
    id: 'g-feat-min',
    type: 'features',
    variant: 'minimal',
    columns: 3,
    eyebrow: 'Features · minimal',
    heading: 'Minimal grid',
    items,
  },
  {
    id: 'g-stats-i',
    type: 'stats',
    variant: 'inline',
    settings: { background: 'surface' },
    items: [
      { value: '45+', label: 'Projects' },
      { value: '96%', label: 'Retention' },
      { value: '98', label: 'Lighthouse' },
      { value: '<24h', label: 'Response' },
    ],
  },
  {
    id: 'g-stats-c',
    type: 'stats',
    variant: 'cards',
    items: [
      { value: '12', label: 'Years' },
      { value: '300+', label: 'Clients' },
      { value: '8', label: 'Counties' },
      { value: '24/7', label: 'Support' },
    ],
  },
  {
    id: 'g-testi-g',
    type: 'testimonials',
    variant: 'grid',
    eyebrow: 'Testimonials · grid',
    heading: 'What clients say',
    items: [
      { quote: 'Fast, friendly and reliable.', author: 'Client One', role: 'CEO' },
      { quote: 'Our leads doubled after launch.', author: 'Client Two', role: 'Founder' },
      { quote: 'Clear communication throughout.', author: 'Client Three', role: 'Manager' },
    ],
  },
  {
    id: 'g-testi-s',
    type: 'testimonials',
    variant: 'single',
    settings: { background: 'surface' },
    eyebrow: 'Testimonials · single',
    heading: 'Featured quote',
    items: [{ quote: 'The best decision we made for our brand this year.', author: 'Client Four', role: 'Director' }],
  },
  {
    id: 'g-countdown-b',
    type: 'countdown',
    variant: 'banner',
    settings: { anchor: 'countdown' },
    eyebrow: 'Countdown · banner',
    heading: 'New Year offer ends in',
    text: 'Ticks every second in the browser; the server renders the first value.',
    target: `${new Date().getFullYear() + 1}-01-01T00:00:00+03:00`,
    cta: { label: 'Claim the offer', to: '#' },
  },
  {
    id: 'g-countdown-i',
    type: 'countdown',
    variant: 'inline',
    settings: { background: 'surface', anchor: 'countdown-ended' },
    eyebrow: 'Countdown · inline, already ended',
    heading: 'Launch day',
    target: '2020-01-01T00:00:00+03:00',
    endedText: 'We are live! Thanks for waiting.',
  },
  {
    id: 'g-cta-b',
    type: 'cta',
    variant: 'banner',
    heading: 'CTA · banner',
    text: 'A strong call to action on the primary colour.',
    cta: { label: 'Act now', to: '#' },
  },
  {
    id: 'g-cta-c',
    type: 'cta',
    variant: 'centered',
    settings: { background: 'primary' },
    heading: 'CTA · centered on primary',
    text: 'Section background set to primary.',
    cta: { label: 'Act now', to: '#' },
  },
  {
    id: 'g-team',
    type: 'team',
    variant: 'grid',
    heading: 'Team · grid',
    items: [
      { name: 'Jane Doe', role: 'Director', initials: 'JD', bio: 'Leads strategy.' },
      { name: 'John Doe', role: 'Engineer', initials: 'JD' },
      { name: 'Amina Ali', role: 'Designer', initials: 'AA' },
    ],
  },
  {
    id: 'g-faq',
    type: 'faq',
    variant: 'two-column',
    heading: 'FAQ · two-column',
    items: [
      { q: 'Question one?', a: 'Answer one.' },
      { q: 'Question two?', a: 'Answer two.' },
    ],
  },
  {
    id: 'g-rich',
    type: 'richText',
    variant: 'narrow',
    heading: 'Rich text · narrow',
    html: '<p>Paragraph text from the CMS editor, with a <a href="#">link</a>.</p><ul><li>List item</li><li>List item</li></ul>',
  },
  {
    id: 'g-contact',
    type: 'contact',
    variant: 'split',
    eyebrow: 'Contact · split',
    heading: 'Contact block',
    text: 'Details from site settings plus the form.',
  },
]
</script>

<template>
  <div>
    <div class="sticky top-16 z-30 border-b border-border bg-surface">
      <div class="container-site flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-sm">
        <span class="font-semibold text-fg">Preset: {{ site.preset.name }}</span>
        <span class="flex flex-wrap gap-2">
          <a
            v-for="p in presets"
            :key="p"
            :href="`/_blocks?preset=${p}`"
            class="rounded-btn border border-border px-2.5 py-1 text-muted hover:text-fg"
            >{{ p }}</a
          >
        </span>
        <span class="flex flex-wrap gap-2">
          <a
            v-for="h in headers"
            :key="h"
            :href="`/_blocks?header=${h}`"
            class="rounded-btn border border-border px-2.5 py-1 text-muted hover:text-fg"
            >navbar: {{ h }}</a
          >
        </span>
        <span class="flex flex-wrap gap-2">
          <a
            v-for="c in campaigns"
            :key="c"
            :href="c ? `/_blocks?campaign=${c}` : '/_blocks'"
            class="rounded-btn border border-border px-2.5 py-1 text-muted hover:text-fg"
            >{{ c || 'no campaign' }}</a
          >
        </span>
      </div>
    </div>
    <BlockRenderer :blocks="blocks" />
  </div>
</template>
