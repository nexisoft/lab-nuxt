# Nexify design rules (concept A · Editorial)

Chosen on 4 December 2026. These rules turn [concept A](concepts/a-editorial.html) into the real
site. When the concept and this page disagree, this page wins. The colours and fonts live in the
`nexify` preset ([`server/data/presets/nexify.json`](../../server/data/presets/nexify.json)).

**The idea in one line:** calm pages, big serif headings, and real work (our products first, then case studies) doing the selling. Interaction is there to show something, not to decorate.

## Type

| Role        | Font               | Size                             | Notes                                        |
| ----------- | ------------------ | -------------------------------- | -------------------------------------------- |
| Hero title  | Fraunces 500       | `clamp(2.75rem, 7.4vw, 6.6rem)`  | Line height 0.98, letter spacing −0.025em    |
| Closing CTA | Fraunces 500       | `clamp(2.8rem, 8vw, 6.5rem)`     | Line height 1                                |
| Section h2  | Fraunces 500       | `clamp(2rem, 4.4vw, 3.4rem)`     | Line height 1.08                             |
| Row titles  | Fraunces 500       | `clamp(1.7rem, 3.4vw, 2.6rem)`   | Service rows, products, case studies         |
| Small h3    | Fraunces 500       | `1.6rem`                         | Process steps, leaders                       |
| Lead        | Inter 400          | `clamp(1.05rem, 1.6vw, 1.25rem)` | Muted colour, at most 62 characters wide     |
| Body        | Inter 400          | `1rem`, line height 1.65         |                                              |
| UI          | Inter 500–600      | `0.86–0.98rem`                   | Buttons, chips, filters                      |
| Labels      | JetBrains Mono 500 | `0.78rem`, uppercase, +0.08em    | Green. Only eyebrows, step numbers, metadata |

- **Italic emphasis** (`<em>`) is Fraunces italic in the brand colour. Use it in the hero, the
  closing line and at most one or two headings in between, never on every heading.
- Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.
- Fonts load from Bunny Fonts with `display=swap`. N2 moves them to self-hosted files.

## Colour

Light and dark values are in the preset. How to use them:

- **Purple** (`primary`) is for actions and links: buttons, the active tab, link arrows, focus rings.
- **Green** (`accent`) is for small highlights: eyebrows, step numbers, the take-home bar in the
  calculator. Never as button text on white (4.25:1 fails contrast).
- **Backgrounds:** `bg` for most sections, `surface` for every second or third (process, about),
  so the page has a rhythm without boxes.
- **No gradients**, except the dark fade on photos. One colour per line, bar or button.

## Space and layout

- Container 1200 px, side gutters 1.25 rem on phones and 2 rem from 768 px.
- Section padding `clamp(4.5rem, 9vw, 8rem)` top and bottom (the preset's `airy` spacing).
- Section heading block at most 760 px wide, with `clamp(2.5rem, 5vw, 4rem)` below it.
- **Hairlines over boxes:** lists of things (services, posts, steps) are rows split by 1 px
  `border` lines. Cards are kept for things that are objects (a product, a calculator, a person).
- Corners: cards 22–28 px, small parts 12 px, buttons and chips fully round (preset radius `full`).
- Shadows only on hover and on screenshot frames.

## Navigation and length

The site is many short pages, not one long one. A visitor should find anything in two clicks.

- **Menu:** five items and one button: Products ▾, Services ▾, Work, About, Resources ▾ and
  "Contact us". Dropdowns open on click or tap, and on hover with a mouse. Escape or a click
  outside closes them.
- **Phones:** a full-screen menu; the dropdowns become an accordion, with the phone number and
  opening hours at the bottom.
- **Inner pages:** a breadcrumb at the top, and one clear next step at the bottom.
- **Footer:** repeats the menu, with the contact details and opening hours.
- **Home page:** at most 7 sections. Each section makes one point and ends with one link deeper
  ("All services", "All work", "All posts").
- **Text limits:** hero lead up to 30 words, a section lead up to 25, a card up to 20. No list
  longer than 7 items. Anything longer belongs on an inner page.

## Components

Each becomes a CMS block or layout part in N3.

| Component       | Where                | What it is                                                                                                       |
| --------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Header          | Every page           | Sticky; gains a blurred background after 8 px of scroll. Logo swaps for dark mode. Theme switch and "Contact us" |
| Dropdown menus  | Every page           | Products (two products with one line each), Services (four columns), Resources (three links with one line each)  |
| Mobile menu     | Every page           | Full screen, accordion groups, "Contact us", phone and hours                                                     |
| Buttons         | Everywhere           | Primary (purple, pill), ghost (outline), small; text link with an arrow that moves on hover                      |
| Logo strip      | Home                 | Client logos in one colour (the text colour), sliding; pauses on hover; stops for reduced motion                 |
| Product row     | Home, Products       | Name, one or two lines, three facts, the main button, a link to the product page. A live preview beside it       |
| Live preview    | Home, product pages  | A small HTML dashboard with tabs (NexiHR: payroll, payslip, returns; NexyPOS: by business type). "Demo data"     |
| Services tabs   | Home                 | The four groups as tabs. One line, then the group's services as links                                            |
| Work card       | Home, Work           | Screenshot in a plain frame with the address label, client and industry, a one-line title                        |
| Case study row  | Work, case studies   | The longer form: screenshot, title, three facts, rows alternating sides. Filter by industry on the Work page     |
| Post row        | Home, Blog           | Category, title, reading time, split by hairlines                                                                |
| Closing         | Home, inner pages    | One big line, two buttons, then phones, email and opening hours                                                  |
| Process         | About, service pages | Four steps; the line above each draws in turn                                                                    |
| Industries      | About                | One sentence; each industry turns purple on hover                                                                |
| PEACE           | About                | Five letters; hover or tap opens the value. Stacked on phones with the text always shown                         |
| Leader          | About                | Duotone photo (colour on hover), name, role, two lines                                                           |
| PAYE calculator | Tools                | Salary field and slider, a three-part bar, the breakdown. Rates come from the CMS in N4                          |
| WhatsApp button | Every page, phones   | Bottom right, +254 723 602 705                                                                                   |
| Swoosh line     | A few places         | A thin purple line that draws once between sections                                                              |

## Motion

- Easing `cubic-bezier(0.22, 1, 0.36, 1)` everywhere.
- Hover 0.25–0.4 s. Reveal on scroll 0.8 s: fade in and rise 22 px, stagger 0.08–0.15 s.
- Lines that draw (swoosh, process) 1.2–2 s.
- **One hero moment:** the logo draws itself, then fills (about 3 s, once).
- Count-ups only for real numbers.
- With reduced motion, everything is simply shown. Without JavaScript, everything is visible.
- **Not used:** parallax, scroll-jacking, custom cursors, autoplay video, animated backgrounds.
- Theme switch and page changes use view transitions where the browser supports them.

## Images

- **Screenshots:** same browser size (1600 × 1000), clean demo data, WebP/AVIF in several sizes.
  Plain frame with the address label, no fake window buttons.
- **People:** real photos with the same background and light. Duotone, full colour on hover.
- **Logos:** one colour, from the CMS. Shown only with the client's OK.

## No AI slop

The site must read as if a person who knows the business wrote it, and look like it was
designed for Nexify, not generated. Every page is checked against this list before it merges.

**Writing**

- Name real things: "container yard system", "KRA filings", "ODPC registration", not
  "solutions", "innovation" or "digital transformation".
- Banned: seamless, elevate, empower, unlock, cutting-edge, innovative, tailored solutions,
  world-class, journey, passionate, trusted partner, transform, leverage, robust, game-changer,
  next level, peace of mind, "we believe", "actually", "handled".
- No slogan pairs ("Clear steps. No surprises."), no "We don't just X. We Y.", no lists of three
  that end in a punchline.
- No numbers we can't back up: no invented stats, counters, client counts or reply-time promises.
  Every number comes from a case study or a product, or is labelled "Demo data".
- No made-up quotes or testimonials.
- Plain headings are fine. A heading says what the section is ("How a project runs").
- Commas and full stops, not long dashes. British spelling, amounts in KES.
- The copy never suggests we audit accounts we prepare. Under the IESBA Code, which ICPAK
  adopts, that is a self-review threat, and for public interest entities it is not allowed.

**Design**

- No gradient blobs, glows, glass effects, neon, or gradient text.
- No emoji or sparkle icons. Icons are simple 2 px line icons, used sparingly.
- No stock photos, AI images or 3D illustrations: real screenshots, real people, the logo. Since 11
  December 2026 also flat pictures drawn for Nexify from its own products and services, in the brand
  colours, with figures marked "Demo data" or "Example" (feedback: the site looked plain).
- No fake window dots, "online" dots or fake terminals.
- No grid of identical icon cards. The layout follows the content (rows, a sentence, letters).
- Every animation shows something real: the logo, a line, a chart filling with data.
