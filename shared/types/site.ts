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
  /**
   * standard: the default sizes. editorial: larger headings at weight 500, small monospace labels in
   * the accent colour, *words between stars* in headings set in italic brand colour.
   */
  typography?: Typography
}

export type Typography = 'standard' | 'editorial'

export type HeaderVariant = 'simple' | 'centered' | 'split' | 'minimal'

export interface NavbarOptions {
  /** Transparent over a banner/slider hero, solid once the page scrolls. */
  transparent: boolean
  sticky: boolean
  shrinkOnScroll: boolean
  mobileMenu: 'dropdown' | 'drawer' | 'fullscreen'
  /** Thin bar above the navbar with phone, email and socials. */
  topBar: boolean
  /** Search button in the navbar; Ctrl K or "/" opens quick search (SiteSearch.vue). */
  search: boolean
}
export type FooterVariant = 'columns' | 'minimal'
export type Decoration = 'none' | 'flag-ribbon' | 'snow' | 'confetti'

/** Editor choices for the campaign decoration. Every field is optional; see shared/utils/decoration.ts. */
export interface DecorationOptions {
  /** Hex colours for confetti pieces and snowflakes (up to 5). Empty = theme colours. */
  colors?: string[]
  amount?: 'few' | 'normal' | 'lots'
  speed?: 'slow' | 'normal' | 'fast'
  /** Confetti: keep falling instead of one burst on page load. */
  loop?: boolean
  /** Snow: flake size. */
  size?: 'sm' | 'md' | 'lg'
  /** Flag ribbon: stripe thickness. */
  thickness?: 'thin' | 'normal' | 'thick'
}

/** Campaign banner at the top of every page. Colours are optional (default: brand colour). */
export interface Announcement {
  text: string
  link?: Link
  /** Hex background. Without `textColor`, black or white is picked for readability. */
  background?: string
  textColor?: string
}

/** Small seasonal item drawn on top of the logo (a Santa hat at Christmas ...). */
export interface LogoAccessory {
  kind: 'santa-hat' | 'snow-cap' | 'flag-pin' | 'party-hat' | 'crescent'
  corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  size: 'sm' | 'md' | 'lg'
  /** Degrees, -45 to 45. */
  tilt: number
  /** Nudge in pixels, -24 to 24. */
  offsetX: number
  offsetY: number
}

/** The logo the header and footer draw right now (site logo, or a campaign's seasonal one). */
export interface ResolvedLogo {
  image?: Image
  /** Light version for dark mode and transparent navbars over photos. */
  imageOnDark?: Image
  /** Show the brand name next to an uploaded logo. Always shown with the letter mark. */
  showName: boolean
  favicon?: Image
  accessory?: LogoAccessory
}

/** A preset = a complete starting look. Editors pick one, then tweak. */
export interface Preset {
  id: string
  name: string
  description: string
  theme: ThemeTokens
  header: HeaderVariant
  navbar: NavbarOptions
  footer: FooterVariant
}

export interface Link {
  label: string
  to: string
}

/** A dropdown entry. With `links` it becomes a column heading, with its links listed under it. */
export interface NavChild extends Link {
  /** One line under the label, e.g. "HR and payroll for East African organisations". */
  description?: string
  links?: Link[]
}

/**
 * Menu item; `children` become a dropdown on desktop and a collapsible list on phones. The dropdown
 * picks its layout from the entries: columns if any has links of its own, a described list if any
 * has a description, otherwise a plain list.
 */
export interface NavItem extends Link {
  children?: NavChild[]
  /** Optional last line of the dropdown, e.g. "All products"; it links to this item's own page. */
  allLabel?: string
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
  announcement?: Announcement
  decoration?: Decoration
  decorationOptions?: DecorationOptions
  /** A string of bulbs under the menu, on top of any decoration. */
  lights?: boolean
  /**
   * Home page hero while live: a slider gets this as an extra first slide, other heroes
   * get this copy (and image) instead of their own.
   */
  hero?: { eyebrow?: string; heading?: string; text?: string; image?: Image; imageMobile?: Image; cta?: Link }
  /** Seasonal logo and favicon, replacing the normal ones while live. */
  logo?: Image
  logoOnDark?: Image
  favicon?: Image
  accessory?: LogoAccessory
}

/** A logo symbol as SVG paths, coloured from the theme so it follows light and dark mode. */
export interface BrandMark {
  /** e.g. "0 0 679.4 623" */
  viewBox: string
  paths: { d: string; tone?: 'primary' | 'accent' }[]
}

export interface SiteSettings {
  brand: {
    name: string
    tagline: string
    description: string
    logo?: Image
    logoOnDark?: Image
    /** Show the name next to an uploaded logo (default true). */
    showName?: boolean
    /** The logo's symbol as SVG path data, so it can be drawn line by line (hero "mark" layout). */
    mark?: BrandMark
    favicon?: Image
    /** Square PNG, 512 × 512: the icon when the site is added to a phone's home screen. */
    appIcon?: Image
    /** Optional version with extra space around the logo, so Android can crop it to a circle. */
    appIconMaskable?: Image
  }
  preset: string
  /** Optional overrides on top of the preset. */
  header?: HeaderVariant
  navbar?: Partial<NavbarOptions>
  footer?: FooterVariant
  themeOverrides?: DeepPartial<ThemeTokens>
  cta: Link
  nav: NavItem[]
  footerLinks: { company: Link[]; resources: Link[]; legal: Link[] }
  contact: {
    email: string
    phone: string
    /** A second number, shown next to the first on the contact page, in the footer and in contact lines. */
    phone2?: string
    address: string
    /** Opening times; days in no row show as closed. */
    openingHours?: OpeningHours[]
    /** Free text that replaces the hours worked out from `openingHours`, e.g. "By appointment". */
    hours?: string
    /** WhatsApp number in international format (+254 …). Turns on WhatsApp links. */
    whatsapp?: string
    /** Where the floating WhatsApp button shows. Default: phones. */
    whatsappButton?: 'phones' | 'all' | 'hidden'
    /** Text the WhatsApp chat starts with. */
    whatsappMessage?: string
  }
  socials: { name: string; url: string }[]
  seo?: SiteSeo
  newsletter?: { requireConfirmation?: boolean; footerSignup?: boolean; heading?: string; text?: string }
  /** Third-party tracking: setting any of these turns on the consent banner. */
  tracking?: { googleAnalyticsId?: string; metaPixelId?: string }
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

/** Days that share the same opening times. Times are 24-hour "HH:MM". */
export interface OpeningHours {
  days: Weekday[]
  opens: string
  closes: string
}

// ---------- Forms (built by editors in the CMS) ----------

export type FormFieldType =
  | 'text'
  | 'email'
  | 'textarea'
  | 'number'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  /** Choices shown as large cards, one or several (`multiple`). */
  | 'cards'
  /** Not a field: starts a new step. The form is then shown one step at a time (formSteps). */
  | 'step'

export interface FormField {
  name: string
  /** For a step: its title. */
  label?: string
  type: FormFieldType
  required?: boolean
  /** Percent of the row, e.g. 50 for two fields side by side. */
  width?: number
  placeholder?: string
  defaultValue?: string | number | boolean
  /** Choice cards may describe each option in one line. */
  options?: { label: string; value: string; description?: string }[]
  /** Choice cards: several may be picked. */
  multiple?: boolean
  /** A step: one line under its title. */
  description?: string
}

export interface SiteForm {
  id: string
  title: string
  submitLabel?: string
  fields: FormField[]
  confirmation: { type: 'message'; html: string } | { type: 'redirect'; url: string }
}

/** Site-wide SEO settings (CMS: Site settings → SEO). */
export interface SiteSeo {
  /** Share image when a page has none of its own (1200 × 630). */
  shareImage?: Image
  /** schema.org type for the business, e.g. LocalBusiness. */
  organizationType?: string
  /** Content of Google Search Console's verification meta tag. */
  googleVerification?: string
}

/** Old address → new address. Created by editors, or automatically when a page slug changes. */
export interface Redirect {
  from: string
  to: string
  permanent: boolean
}

export interface PageSeo {
  title?: string
  description?: string
  /** Share image (Facebook, WhatsApp, LinkedIn, X). */
  image?: Image
  noindex?: boolean
}

/** What /api/site returns: everything the layout needs, already merged. */
export interface ResolvedSite {
  settings: SiteSettings
  preset: { id: string; name: string }
  theme: ThemeTokens
  header: HeaderVariant
  navbar: NavbarOptions
  footer: FooterVariant
  campaign: Pick<Campaign, 'id' | 'name' | 'hero'> | null
  announcement: (Announcement & { id: string }) | null
  decoration: Decoration
  decorationOptions: DecorationOptions
  lights: boolean
  logo: ResolvedLogo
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

export interface Image {
  src: string
  alt: string
  /** Of the original upload; lets the browser reserve space before the image arrives. */
  width?: number
  height?: number
  /** Smaller copies for phones: "…/a-400x300.webp 400w, …/a-800x600.webp 800w". From the CMS only. */
  srcset?: string
}

export interface HeroSlide {
  id: string
  eyebrow?: string
  heading: string
  text?: string
  cta?: Link
  image: Image
  /** Shown above the text below 1024px, instead of `image` behind it. */
  imageMobile?: Image
  /** Short name for the slide's button ("Audit"). Without any, the slider shows dots. */
  label?: string
  /** ISO date-times; the slide only shows between them. */
  showFrom?: string
  showUntil?: string
}

/** "mark": text beside the brand mark from Site settings, which draws itself on load. */
export interface HeroBlock extends BlockBase<'hero', 'centered' | 'split' | 'banner' | 'slider' | 'mark'> {
  eyebrow?: string
  heading: string
  text?: string
  primaryCta?: Link
  secondaryCta?: Link
  image?: Image
  /** banner/slider: darkening over the image, 0–80 (%). */
  overlay?: number
  /** banner/slider: where the text sits. */
  textPosition?: 'left' | 'center'
  /** banner/slider: section height. */
  height?: 'medium' | 'tall' | 'full'
  /** slider only. */
  slides?: HeroSlide[]
  /** slider only: seconds per slide, 0 = no autoplay. */
  autoplaySeconds?: number
  /** slider only: keep `heading` on screen above every slide, as the page's main heading. */
  showHeading?: boolean
}

export interface ImageBannerBlock extends BlockBase<'imageBanner', 'full' | 'contained'> {
  image: Image
  heading?: string
  text?: string
  link?: Link
  overlay?: number
}

/** "letters": a large first letter on each item (values that spell a word); "steps": numbered. */
export interface FeaturesBlock extends BlockBase<'features', 'cards' | 'minimal' | 'letters' | 'steps'> {
  eyebrow?: string
  heading: string
  text?: string
  columns?: 2 | 3 | 4 | 5
  items: {
    title: string
    text: string
    tag?: string
    meta?: string
    link?: Link
    bullets?: string[]
    /** "cards" only. */
    image?: Image
    links?: Link[]
  }[]
}

export interface StatsBlock extends BlockBase<'stats', 'inline' | 'cards'> {
  items: { value: string; label: string }[]
}

export interface TestimonialsBlock extends BlockBase<'testimonials', 'grid' | 'single'> {
  eyebrow?: string
  heading: string
  items: { quote: string; author: string; role?: string }[]
}

/** "statement": a very large centred heading, for the end of a page. */
export interface CtaBlock extends BlockBase<'cta', 'banner' | 'centered' | 'statement'> {
  heading: string
  text?: string
  cta: Link
  /** Add a WhatsApp button next to the main one (needs a WhatsApp number in Site settings). */
  whatsapp?: boolean
  /** Show the phone numbers, email and opening hours from Site settings under the buttons. */
  showContact?: boolean
}

export interface RichTextBlock extends BlockBase<'richText', 'narrow' | 'wide'> {
  heading?: string
  /** Trusted HTML from the CMS editor. */
  html: string
}

export interface TeamBlock extends BlockBase<'team', 'grid'> {
  heading: string
  text?: string
  /** Tint the photos in the brand colour, so photos taken in different places look like one set. */
  duotone?: boolean
  items: { name: string; role: string; bio?: string; initials: string; photo?: Image }[]
}

export interface FaqBlock extends BlockBase<'faq', 'accordion' | 'two-column'> {
  heading: string
  items: { q: string; a: string }[]
}

/** Live countdown to a date (a launch, a sale, New Year). */
export interface CountdownBlock extends BlockBase<'countdown', 'banner' | 'inline'> {
  eyebrow?: string
  heading: string
  text?: string
  /** ISO date-time. */
  target: string
  /** Shown instead of the clock once the date has passed. */
  endedText?: string
  /** Remove the whole section once the date has passed. */
  hideWhenEnded?: boolean
  cta?: Link
}

export interface ContactBlock extends BlockBase<'contact', 'split'> {
  eyebrow?: string
  heading: string
  text?: string
  /** Optional form next to the contact details. */
  form?: SiteForm
}

export interface FormBlock extends BlockBase<'form', 'card' | 'plain'> {
  eyebrow?: string
  heading?: string
  text?: string
  form: SiteForm
}

export interface NewsletterBlock extends BlockBase<'newsletter', 'banner' | 'inline'> {
  eyebrow?: string
  heading: string
  text?: string
  buttonLabel?: string
}

/** Case study cards on any page: the featured ones, or the latest. Cards come from /api/work. */
export interface CaseStudiesBlock extends BlockBase<'caseStudies', 'grid'> {
  eyebrow?: string
  heading: string
  text?: string
  show?: 'featured' | 'latest'
  /** How many cards (default 3). */
  limit?: number
  /** e.g. "All work" → /work */
  link?: Link
}

/** The newest blog posts on any page (all, or one category). Rows come from /api/posts. */
export interface PostsBlock extends BlockBase<'posts', 'rows'> {
  eyebrow?: string
  heading: string
  text?: string
  /** Category slug; empty = all posts. */
  category?: string
  /** How many posts (default 3). */
  limit?: number
  /** e.g. "All posts" → /blog */
  link?: Link
}

/** Service rows or cards on any page (the /services page, the home page). Items come from /api/services. */
/** "tabs": one group at a time, with a line about the group beside its services. */
export interface ServicesBlock extends BlockBase<'services', 'rows' | 'cards' | 'tabs'> {
  eyebrow?: string
  heading: string
  text?: string
  /** Only the services in this group; empty = all, under their group headings. */
  category?: string
  /** "tabs" only: a line shown beside each group's services, matched by group name. */
  groupLines?: { group: string; text: string }[]
  /** e.g. "All services" → /services */
  link?: Link
}

/** Products on any page: alternating rows with a live preview, or simple cards. Items come from /api/products. */
export interface ProductsBlock extends BlockBase<'products', 'rows' | 'cards'> {
  eyebrow?: string
  heading: string
  text?: string
  /** How many products (default all). */
  limit?: number
  /** e.g. "All products" → /products */
  link?: Link
}

/** The PAYE and net pay calculator. Rates come from the CMS (Tax tools → Payroll rates). */
export interface PayeCalculatorBlock extends BlockBase<'payeCalculator', 'standard'> {
  eyebrow?: string
  heading?: string
  text?: string
  /** e.g. "Run payroll with NexiHR" → /products/nexihr */
  link?: Link
  /** e.g. "Our tax services" → /services/tax */
  secondLink?: Link
}

/** Upcoming KRA and payroll deadlines, worked out from the rules in the CMS (Tax tools → Deadlines). */
export interface TaxDeadlinesBlock extends BlockBase<'taxDeadlines', 'standard'> {
  eyebrow?: string
  heading?: string
  text?: string
  /** How many months ahead to list (default 12). */
  months?: number
  link?: Link
}

/** Client or partner logos (or names in bold where there is no logo): a slow moving strip, or a still row. */
export interface LogosBlock extends BlockBase<'logos', 'marquee' | 'row'> {
  /** A short line above the logos, e.g. "Some of the businesses we work with". */
  heading?: string
  /** "mono": every logo in the text colour (needs logos with a see-through background); "original": their own colours. */
  tone?: 'mono' | 'original'
  items: LogoItem[]
}

export interface LogoItem {
  name: string
  /** Without one, the name is shown in bold instead (a client with no logo yet, or a word strip). */
  image?: Image
  /** Optional web address the logo links to. */
  url?: string
  /** Wide wordmarks look right smaller, square marks larger. Default medium. */
  size?: 'small' | 'medium' | 'large'
}

/** A thin line between sections. "swoosh" and "wave" draw themselves when scrolled to. */
export type DividerBlock = BlockBase<'divider', 'swoosh' | 'wave' | 'line'>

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
  | ImageBannerBlock
  | CountdownBlock
  | FormBlock
  | NewsletterBlock
  | CaseStudiesBlock
  | ServicesBlock
  | PostsBlock
  | ProductsBlock
  | LogosBlock
  | DividerBlock
  | PayeCalculatorBlock
  | TaxDeadlinesBlock

export type BlockType = Block['type']

export interface Page {
  slug: string
  title: string
  seo?: PageSeo
  blocks: Block[]
}

// ---------- Case studies (/work) ----------

/** A number or short fact for the facts strip, e.g. { value: '13', label: 'modules' }. */
export interface CaseStudyFact {
  value?: string
  label: string
}

export interface CaseStudy {
  slug: string
  /** The headline: what we built, in one line. */
  title: string
  /** Client name, or a description when they prefer not to be named ("A Mombasa container yard"). */
  client: string
  clientLogo?: Image
  industry: string
  services: string[]
  /** One or two lines for cards and search results. */
  summary: string
  cover?: Image
  facts: CaseStudyFact[]
  /** Trusted HTML from the CMS editor. */
  challengeHtml: string
  solutionHtml: string
  /** May be empty until the results are in; the section is then left out. */
  resultHtml: string
  gallery: { image: Image; caption?: string }[]
  steps: { title: string; text?: string }[]
  quote?: { text: string; name: string; role?: string }
  /** e.g. "Designed, built, hosted and supported since 2025" */
  role?: string
  stack: string[]
  /** Live address of the client's system or site, if public. */
  website?: string
  featured?: boolean
  publishedAt: string
  updatedAt?: string
  seo?: PageSeo
}

/** What lists and cards need. */
export type CaseStudySummary = Pick<
  CaseStudy,
  | 'slug'
  | 'title'
  | 'client'
  | 'clientLogo'
  | 'industry'
  | 'services'
  | 'summary'
  | 'cover'
  | 'facts'
  | 'featured'
  | 'publishedAt'
  | 'updatedAt'
  | 'seo'
>

// ---------- Services (/services/<slug>) ----------

/** A short item: a step in "How it works" or a row in "What's included". */
export interface TitledItem {
  title: string
  text?: string
}

export interface Service {
  slug: string
  title: string
  /** The group it is listed under, e.g. "Accounting & Tax". */
  category?: string
  /** Lower comes first; groups appear in the order of their first service. */
  sortOrder?: number
  /** One or two lines for lists, cards and Google. */
  summary: string
  /** Optional, e.g. "From KSh 65,000". */
  price?: string
  cover?: Image
  /** "What we do". Trusted HTML from the CMS editor. */
  bodyHtml: string
  includes: TitledItem[]
  steps: TitledItem[]
  faqs: { q: string; a: string }[]
  /** Case studies tagged with any of these services are shown under "Related work". Empty = the title. */
  workServices: string[]
  /** Heading and line above the contact button; defaults are used when empty. */
  ctaHeading?: string
  ctaText?: string
  updatedAt?: string
  seo?: PageSeo
}

/** What lists, menus and the services block need. */
export type ServiceSummary = Pick<
  Service,
  'slug' | 'title' | 'category' | 'sortOrder' | 'summary' | 'price' | 'cover' | 'updatedAt' | 'seo'
>

// ---------- Products (/products/<slug>) ----------

/** One screen of a product preview: a tab, a title line, a few figures and rows. */
export interface ProductScreen {
  /** The tab, e.g. "Payroll" or "Pharmacy". */
  tab: string
  /** Bold line at the top, e.g. "December 2026 payroll". */
  title?: string
  /** Small line beside it, e.g. "48 employees". */
  note?: string
  /** Figures in boxes, e.g. { label: 'Net pay', value: 'KES 2.52M' }. Two or four read best. */
  figures: { label: string; value: string }[]
  /** Lines under the figures, e.g. { label: 'PAYE', value: 'KES 555,200', badge: 'Ready' }. */
  rows: { label: string; value: string; badge?: string }[]
}

/**
 * A preview of the product built from text, not a screenshot: it stays sharp, follows light and
 * dark mode, and is edited in the CMS. Always labelled "Demo data".
 */
export interface ProductPreview {
  /** What the tabs switch between, read out by screen readers, e.g. "Business type". */
  tabsLabel?: string
  screens: ProductScreen[]
}

export interface Product {
  slug: string
  /** The product name, e.g. "NexiHR". */
  title: string
  /** What kind of product, shown above the name, e.g. "HR & payroll". */
  category?: string
  /** Lower comes first. */
  sortOrder?: number
  /** One line for menus and cards, e.g. "HR and payroll for East African organisations". */
  tagline: string
  /** Two or three lines for the product row, the product page and Google. */
  summary: string
  logo?: Image
  /** Short facts shown as tags, e.g. "14-day free trial". */
  facts: string[]
  /** The main button, e.g. "Request a demo". Links that leave the site open in a new tab. */
  link?: Link
  /** A picture of the product's screen. When there is one, it shows instead of the preview. */
  screenshot?: Image
  preview?: ProductPreview
  /** "What it does". Trusted HTML from the CMS editor. */
  bodyHtml: string
  features: TitledItem[]
  /** Heading for the list of names below, e.g. "Modules" or "Business types". */
  listTitle?: string
  /** Short names, e.g. module names or the kinds of business it suits. */
  list: string[]
  steps: TitledItem[]
  faqs: { q: string; a: string }[]
  /** Heading and line above the contact button; defaults are used when empty. */
  ctaHeading?: string
  ctaText?: string
  updatedAt?: string
  seo?: PageSeo
}

/** What lists, menus, search and the Products block need. */
export type ProductSummary = Pick<
  Product,
  | 'slug'
  | 'title'
  | 'category'
  | 'sortOrder'
  | 'tagline'
  | 'summary'
  | 'logo'
  | 'facts'
  | 'link'
  | 'screenshot'
  | 'preview'
  | 'updatedAt'
  | 'seo'
>

// ---------- Blog ----------

export interface PostCategory {
  slug: string
  name: string
  /** One or two lines for the category page and Google. */
  description?: string
}

export interface PostAuthor {
  slug: string
  name: string
  /** e.g. "Director, accounting and tax" */
  role?: string
  bio?: string
  photo?: Image
  /** A profile page, e.g. LinkedIn. */
  url?: string
}

/** A heading in a post, for the contents list. */
export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

export interface Post {
  slug: string
  title: string
  excerpt: string
  publishedAt: string
  /** Trusted HTML from the CMS editor, with heading ids and highlighted code (see preparePostHtml). */
  html: string
  /** The h2 and h3 headings, for the contents list. */
  toc: TocItem[]
  readingMinutes: number
  category?: PostCategory
  author?: PostAuthor
  cover?: Image
  updatedAt?: string
  seo?: PageSeo
}

/** What lists need: everything but the article itself. */
export type PostSummary = Omit<Post, 'html' | 'toc'>

// ---------- Tax tools (Kenya): rates and deadlines kept in the CMS ----------

/** A PAYE band on monthly taxable pay. The last band has no upper limit. Rates in %. */
export interface PayeBand {
  upTo?: number
  rate: number
}

export interface PayrollRates {
  /** ISO date the rates apply from, shown under the calculator. */
  effectiveFrom: string
  bands: PayeBand[]
  /** Monthly personal relief, taken off the tax. */
  personalRelief: number
  /** Employee share; the employer pays the same. Tier I up to the lower limit, Tier II up to the upper. */
  nssf: { rate: number; lowerLimit: number; upperLimit: number }
  shif: { rate: number; minimum: number }
  /** Employee share; the employer pays the same. */
  housingLevy: { rate: number }
  /** Contributions taken off gross pay before PAYE is worked out. */
  deductBeforePaye: { nssf: boolean; shif: boolean; housingLevy: boolean }
  /** e.g. "Finance Act 2026; NSSF Year 4 from February 2026". */
  note?: string
}

/**
 * "monthly": that day of every month (moved to the working day before a weekend or holiday);
 * "monthlyWorkingDay": the nth working day of every month; "yearly": a day in one month;
 * "months": that day in the listed months (e.g. instalment tax).
 */
export type DeadlineRule = 'monthly' | 'monthlyWorkingDay' | 'yearly' | 'months'

export interface TaxDeadline {
  title: string
  text?: string
  rule: DeadlineRule
  day: number
  /** "yearly": 1–12. */
  month?: number
  /** "months": 1–12 each. */
  months?: number[]
  /** Monthly deadlines are for the month before ("PAYE for November"). */
  forPreviousMonth?: boolean
  link?: Link
}

export interface TaxTools {
  rates: PayrollRates
  deadlines: TaxDeadline[]
  /** Public holidays the law doesn't fix, e.g. Idd-ul-Fitr once gazetted. ISO dates. */
  holidays: { date: string; name: string }[]
}
