// shared/types/site.ts
// Types shared by app/ and server/. In M4 these shapes come from Payload;
// until then they come from the JSON files in server/data/.

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }

/** Semantic colour roles. Components use these names, never palette colours. */
export interface ColorTokens {
  primary: string
  /** Text colour that sits on top of `primary` (buttons, banners). */
  primaryFg: string
  secondary: string
  accent: string
  bg: string
  surface: string
  fg: string
  muted: string
  border: string
}

export type RadiusScale = 'none' | 'sm' | 'md' | 'lg' | 'full'
export type SpacingScale = 'compact' | 'normal' | 'airy'
export type ButtonStyle = 'solid' | 'outline' | 'soft' | 'pill'
export type MotionLevel = 'none' | 'subtle' | 'lively'

export interface ThemeTokens {
  colors: { light: ColorTokens; dark: ColorTokens }
  fonts: { heading: string; body: string }
  radius: RadiusScale
  spacing: SpacingScale
  buttonStyle: ButtonStyle
  motion: MotionLevel
}

export type HeaderVariant = 'simple' | 'centered'
export type FooterVariant = 'columns' | 'minimal'
export type Decoration = 'none' | 'flag-ribbon' | 'snow' | 'confetti'

/** A preset = a complete starting look. Editors pick one, then tweak. */
export interface Preset {
  id: string
  name: string
  description: string
  theme: ThemeTokens
  header: HeaderVariant
  footer: FooterVariant
}

export interface Link {
  label: string
  to: string
}

export interface Campaign {
  id: string
  name: string
  status: 'draft' | 'published'
  /** ISO date-time with offset, e.g. 2026-12-12T00:00:00+03:00 */
  startsAt: string
  endsAt: string
  /** Higher wins when campaigns overlap. */
  priority: number
  /** Repeat every year on the same dates (Christmas, Jamhuri Day). */
  recurringYearly?: boolean
  theme?: DeepPartial<ThemeTokens>
  announcement?: { text: string; link?: Link }
  decoration?: Decoration
  /** Replaces copy of the first hero block on the home page while active. */
  hero?: { eyebrow?: string; heading?: string; text?: string }
}

export interface SiteSettings {
  brand: { name: string; tagline: string; description: string }
  preset: string
  /** Optional overrides on top of the preset. */
  header?: HeaderVariant
  footer?: FooterVariant
  themeOverrides?: DeepPartial<ThemeTokens>
  cta: Link
  nav: Link[]
  footerLinks: { company: Link[]; resources: Link[]; legal: Link[] }
  contact: { email: string; phone: string; address: string; hours: string }
  socials: { name: string; url: string }[]
}

/** What /api/site returns: everything the layout needs, already merged. */
export interface ResolvedSite {
  settings: SiteSettings
  preset: { id: string; name: string }
  theme: ThemeTokens
  header: HeaderVariant
  footer: FooterVariant
  campaign: Pick<Campaign, 'id' | 'name' | 'hero'> | null
  announcement: (Campaign['announcement'] & { id: string }) | null
  decoration: Decoration
  /** True when preview params changed the result; the page must not be indexed. */
  preview: boolean
  /** Seconds this result stays valid (capped at the next campaign start/end). */
  cacheSeconds: number
}

// ---------- Page builder ----------

export type RevealPreset = 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'zoom'

export interface BlockSettings {
  background?: 'none' | 'surface' | 'primary'
  spacing?: 'none' | 'sm' | 'md' | 'lg'
  animation?: RevealPreset | 'none'
  anchor?: string
}

interface BlockBase<T extends string, V extends string = string> {
  id: string
  type: T
  variant?: V
  settings?: BlockSettings
}

export interface HeroBlock extends BlockBase<'hero', 'centered' | 'split'> {
  eyebrow?: string
  heading: string
  text?: string
  primaryCta?: Link
  secondaryCta?: Link
  image?: { src: string; alt: string }
}

export interface FeaturesBlock extends BlockBase<'features', 'cards' | 'minimal'> {
  eyebrow?: string
  heading: string
  text?: string
  columns?: 2 | 3 | 4
  items: { title: string; text: string; tag?: string; meta?: string; link?: Link; bullets?: string[] }[]
}

export interface StatsBlock extends BlockBase<'stats', 'inline' | 'cards'> {
  items: { value: string; label: string }[]
}

export interface TestimonialsBlock extends BlockBase<'testimonials', 'grid' | 'single'> {
  eyebrow?: string
  heading: string
  items: { quote: string; author: string; role?: string }[]
}

export interface CtaBlock extends BlockBase<'cta', 'banner' | 'centered'> {
  heading: string
  text?: string
  cta: Link
}

export interface RichTextBlock extends BlockBase<'richText', 'narrow' | 'wide'> {
  heading?: string
  /** Trusted HTML from the CMS editor. */
  html: string
}

export interface TeamBlock extends BlockBase<'team', 'grid'> {
  heading: string
  text?: string
  items: { name: string; role: string; bio?: string; initials: string }[]
}

export interface FaqBlock extends BlockBase<'faq', 'accordion' | 'two-column'> {
  heading: string
  items: { q: string; a: string }[]
}

export interface ContactBlock extends BlockBase<'contact', 'split'> {
  eyebrow?: string
  heading: string
  text?: string
}

export type Block =
  | HeroBlock
  | FeaturesBlock
  | StatsBlock
  | TestimonialsBlock
  | CtaBlock
  | RichTextBlock
  | TeamBlock
  | FaqBlock
  | ContactBlock

export type BlockType = Block['type']

export interface Page {
  slug: string
  title: string
  seo?: { title?: string; description?: string; noindex?: boolean }
  blocks: Block[]
}
