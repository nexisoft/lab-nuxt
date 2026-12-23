# Nexify website redesign: plan

The new nexify.co.ke, built on this boilerplate. Status: **approved; N0 and N1 done, concept A
(Editorial) chosen and reworked: products first, a short home page, menus to separate pages; N2 in
progress** (6 December 2026). Decisions so far are in section 14.

- Concepts: open [`docs/nexify/concepts/index.html`](concepts/index.html) in a browser.
- Design rules for the chosen concept, including the "no AI slop" checklist:
  [`design-rules.md`](design-rules.md).

## 1. Goal

A site that makes a visitor think "I want exactly this": clean, fast, interactive and memorable,
and proof that Nexify builds software at a senior level. It must also win on Google and be easy
to blog on often.

Success looks like:

- Lighthouse 95+ on mobile for every page type (performance, accessibility, best practices, SEO).
- Page 1 on Google for our main local searches within 6 months (see section 8).
- Enquiries come from the site every month, and we know which page sent them.
- Publishing a blog post takes an editor 15 minutes, with no developer.

## 2. What we're replacing

The current site (checked on 4 December 2026) is one long page with anchor links:

- **No supporting pages:** no service pages, portfolio or blog, so Google has almost nothing to rank.
- **No proof:** no case studies, testimonials or numbers, and only one client logo.
- **Placeholders and slips:** the Terms, Privacy and Cookie links go nowhere. That's risky for a company
  that sells data protection. There are typos in the values ("Perfomance", "Apreciation"), and the
  site shows a Gmail address instead of `info@nexify.co.ke`.
- **SEO:** no `sitemap.xml` (robots.txt points at `sitemap.php`), and no structured data for a local business.

## 3. What we have to work with

From the company profile (November 2026), the project screenshots and the client logos:

- **The company:** a business and technology company, incorporated in January 2025, based in Mombasa
  and serving Kenya and beyond. Mission, vision, goals and the **PEACE** values (Performance, Ethics,
  Appreciation, Commitment, Enhancement) move over, with the wording tightened and the typos fixed.
- **Our own products**, the strongest proof of engineering:
  - **NexiHR** (`hr.nexify.co.ke`): cloud HR and payroll for East African businesses. It handles
    multiple companies, follows KRA rules, has an employee self-service portal and 10+ modules.
  - **NexyPOS** (`www.kinlydin.co.ke/NexyPos/`): an all-in-one business system for pharmacies, spare parts shops, phone repair
    stores, agrovets, salons and restaurants. It has a 14-day free trial and is used in 4 countries.
- **Client systems we built** (become case studies):
  - **Strobell360** for Strobell Africa Limited: projects, engineering tasks, construction,
    procurement, the materials-testing lab pipeline from intake to published results, billing,
    receivables and audit trail logs.
  - **Container yard management:** gate in and out, container surveys, stock by shipping line
    (TEUs), yard economics and billing. A perfect fit for Mombasa's port economy.
  - **Repair shop management:** front desk, repair hub, POS, inventory, technicians and finance.
- **Clients with logos:** Strobell Africa, Stonefield Network, Last Moran General Agencies,
  Tileland, Nairobi Homes Nursing Homes, and Dr Nadia Beauty Spa & FeNa Clinic.
- **Leaders:** Catherine Mamba, Director (accounting, tax, IFRS and ISA, financial governance), and
  Antony Kilonzo, Director (business and IT consulting, infrastructure and security, renewable energy).
- **Industries served:** clearing and forwarding, transport, distribution, real estate, travel and
  tourism, non-profit, construction, fashion, hospitality and health.

## 4. Positioning and services

Software first, so the site shows what we build. **Our products lead:** NexiHR and NexyPOS come
first on the home page and in the menu. Case studies follow in a shorter form, then the business
services, in four groups. Every service from the profile stays, plus HR, company secretarial and
data protection.

1. **Software & Technology**
   - Custom software and automation: ERP, HR, POS, school, hospital, logistics and hotel systems,
     API integrations, databases, workflow digitisation. **This leads the site.**
   - Websites and web apps.
   - Cloud, networks and managed IT: cloud and hybrid set-ups, LAN/WAN/Wi-Fi, structured cabling,
     servers and routers, hardware supply, ongoing support.
   - Cybersecurity: security audits, vulnerability scans, endpoint and identity protection,
     email security, data loss prevention, 24/7 monitoring.
   - Communication tools: VoIP, unified communications, video conferencing, contact centres.
   - Security systems: CCTV, access control and biometrics, electric fencing, alarms.
   - Solar and renewable energy: panels, inverters and batteries, solar water heating, maintenance.
2. **Accounting & Tax**
   - Accounting and reporting: outsourced accounting, bookkeeping automation, management
     dashboards, performance analysis.
   - Tax compliance and advisory: PAYE, VAT, corporation tax, WHT, Housing Levy, NSSF and SHIF
     filings, eTIMS, tax audits and KRA representation, tax planning.
3. **Audit & Assurance**
   - Statutory audits (Nexify holds the practising certificate).
   - Systems audits, internal controls, data backup and controls, forensic audit trails,
     controls design and process improvement.
4. **People, Data & Growth**
   - HR and payroll: recruitment, automated payroll, HR compliance, performance. Links to NexiHR.
   - Company secretarial.
   - Data protection: audits, ODPC registration, staff training, data lifecycle compliance.
   - Business growth: process mapping, efficiency, go-to-market, brand and customer experience.

That is about 15 service pages. Each one only goes live when it has real content (what we do,
how it works, related work, FAQs), because thin pages hurt rankings.

## 5. Look and feel

**Light, clean, with dark mode** (it follows the device setting, with a switch). Calm off-white
pages, one strong colour, big confident headings, plenty of space, and motion that's purposeful.

**Colours from the logo:**

| Role                       | Light mode | Dark mode | Why                                                                          |
| -------------------------- | ---------- | --------- | ---------------------------------------------------------------------------- |
| Brand (buttons, links)     | `#3E2961`  | `#AE8DE2` | The logo purple: 12.4:1 with white, very readable                            |
| Accent (highlights, icons) | `#1B8E26`  | `#3FBF4C` | The logo green. White text on it is only 4.25:1, so not used for button text |
| Green button (if wanted)   | `#157A20`  | `#3FBF4C` | Slightly darker green: 5.5:1 with white                                      |
| Page background            | `#FAF9FC`  | `#0F0B1A` | Off-white with a hint of purple / deep purple-black                          |

The profile uses softer versions (a sage green and a lilac). The site uses the logo colours,
because they are the brand and they pass the contrast checks.

**Logo:** there is no vector file, so we redraw it as a clean SVG and produce:

- the full-colour logo and the logo with the wordmark;
- a version for dark backgrounds, since the dark purple disappears on black;
- one-colour versions;
- the favicon, a simplified mark that stays sharp at 16 px;
- the phone home-screen icon;
- the default share image.

**Fonts:** Fraunces for headings (chosen with concept A), Inter for body text and JetBrains Mono
for small labels. All free and self-hosted from N2, so no Google request slows the first paint.

**Signature details** (what makes it ours, not a template):

- **The swoosh line:** the curve from the N logo becomes one continuous line that draws itself as
  you scroll. It links the hero, services, work and contact, and ends under "Start a project".
- **Live interfaces, not flat screenshots:** product and case study previews are small, real HTML
  dashboards. Numbers count up, charts draw, and visitors can click between screens.
- **Results as numbers** on every case study ("lab results published: 31, intake to sign-off tracked").
- **Duotone photos:** team and site photos get a purple and green treatment, so photos taken in
  different places look like one set. Hovering shows the full-colour photo.
- **Engineering touches:** quick search with Ctrl/⌘ K, code-style section labels, and the site's own
  Lighthouse score shown in the footer.

**References (ideas, not copies):** ThemeForest templates such as Framo, Awwwards agency Sites of the
Day, Tiller (a B2B SaaS agency), Goji Labs (clear service split) and Snipp Studio (only the portfolio
is in colour). ThemeForest templates are paid and their licence forbids copying the design, so we
take ideas and build our own.

**First design step: 3 home page concepts** as clickable mock-ups with real content, in
[`concepts/`](concepts/index.html). **A was chosen**; its rules are in
[`design-rules.md`](design-rules.md).

- **A. Editorial:** light, huge type, lots of space, with the swoosh line running through the page.
  Calm and premium, like an award-winning agency site.
- **B. Product-led:** a bento grid of services, live product dashboards and soft colour glows.
  It shows the engineering first.
- **C. Command centre:** the hero is a search-style prompt, "What do you need?", with suggestions
  that jump to the right service. Monospace accents and alternating dark sections. The most
  "engineer" of the three.

## 6. Interactivity

Interactive, but never at the cost of speed. Every piece below must fit the speed budget in section 9.

| Feature               | What the visitor gets                                                                                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Services tabs         | On the home page, the four service groups as tabs: one group at a time, each linking to its service pages                                                                                                        |
| Live product previews | Click through NexiHR (payroll, payslip, returns) and NexyPOS (by business type) on the home page and product pages                                                                                               |
| Work filter           | Filter case studies by industry or service instantly; results counters; screenshot lightbox                                                                                                                      |
| Free tools            | **Kenya PAYE / net salary calculator** (PAYE, SHIF, NSSF, Housing Levy), **KRA deadlines calendar** with "add to my calendar", ODPC registration fee check. Rates are kept in the CMS with a "last checked" date |
| Project planner       | "Start a project" as a short multi-step form: service → scope → budget → timeline → contact, with a progress bar                                                                                                 |
| Quick search          | Ctrl/⌘ K, or the search button, finds services, work and blog posts                                                                                                                                              |
| Dark mode switch      | Smooth switch that remembers the visitor's choice, with no flash on load                                                                                                                                         |
| Menus                 | Dropdowns for Products, Services and Resources; an accordion on phones                                                                                                                                           |
| Scroll moments        | Swoosh line, section reveals and the "how a project runs" steps                                                                                                                                                  |
| PEACE values          | Each letter opens its value on hover or tap                                                                                                                                                                      |
| Contact shortcuts     | WhatsApp (+254 723 602 705) and tap-to-call buttons on phones                                                                                                                                                    |
| Page transitions      | Smooth fades between pages in browsers that support it                                                                                                                                                           |

**How it stays fast:**

- No animation library by default. We use CSS animations and scroll-driven CSS, with small amounts
  of code only where needed.
- Interactive parts load their code only when they scroll into view or are tapped (Nuxt lazy hydration).
- Everything works without the animations: they switch off for people who ask their device for less
  motion, and in older browsers the content is simply shown.

The tools are also SEO magnets. People search "PAYE calculator Kenya" every month, and each visit
is a chance to mention NexiHR and our tax services.

## 7. Pages and navigation

A multi-page site, not one long page. Every item in the menu is its own page with its own address,
so each can rank on Google. Try the menus in concept A: each link opens a placeholder that lists
what that page will hold.

**Main menu** (five items and one button):

```text
Products ▾     NexiHR · NexyPOS · All products
Services ▾     the four groups, each with its services
Work
About
Resources ▾    Blog · PAYE calculator · KRA deadlines
[Contact us]
```

On phones the dropdowns become an accordion, with the phone number and opening hours at the
bottom. Inner pages show a breadcrumb (Home / Services / Tax compliance), and the footer repeats
the menu.

**All pages:**

```text
/                          Home
/services                  All services, in the four groups
/services/<service>        One page per service (about 15): the main SEO landing pages
/products                  NexiHR and NexyPOS
/products/<product>        Product page: features, live preview, link to sign up or book a demo
/work                      Case studies, filter by industry and service
/work/<project>            One case study: problem → approach → result, stack, screenshots
/tools/paye-calculator     Free Kenya PAYE / net salary calculator
/tools/kra-deadlines       Free KRA deadlines calendar
/blog                      All posts, filter by category
/blog/<post>               Post, with author, reading time, contents list, related posts
/blog/category/<cat>       Category pages (also indexed)
/about                     Story, mission and vision, PEACE values, leaders and team, industries
/contact                   Form, WhatsApp, phones, map, hours
/start-a-project           Project planner
/privacy /terms /cookies   Real legal pages (templates already in the boilerplate)
```

**Home page, top to bottom** (concept A, 7 sections):

1. Hero: the logo draws itself; "See our products" and "Contact us".
2. A sliding strip of client logos in one colour (testimonial quotes later).
3. Our products: NexiHR and NexyPOS, each with a live preview and its main button.
4. Services: the four groups as tabs.
5. Three case study cards.
6. The three latest blog posts.
7. A closing call to action with phones, email, WhatsApp and opening hours.

**Keep it short:** the home page introduces, and the detail lives one click away. How a project
runs, the industries, the PEACE values and the leaders move to About; the PAYE calculator gets its
own page; the work filter is on the Work page. The limits are in
[`design-rules.md`](design-rules.md).

**Team section:** the two directors for now (photo, role, expertise, LinkedIn), with room for the
wider team later. It goes on the About page. Built with the existing Team block. Better photos
will be uploaded in the CMS later.

## 8. SEO (built in from the start)

Already in the boilerplate: sitemap, robots.txt, canonical links, Open Graph tags, JSON-LD,
redirects, staging kept out of Google, Lighthouse and link checks in CI.

Added for Nexify:

- **Local business data:** `ProfessionalService` with the Mombasa address, hours, phones and map
  position. The same name, address and phone everywhere, matching the Google Business Profile.
- **Structured data per page:**
  - `Service` on service pages;
  - `SoftwareApplication` on product pages;
  - `BlogPosting` with the author on posts;
  - `Person` for the leaders;
  - breadcrumbs everywhere;
  - `Review` only for real reviews.
- **One main search phrase per page.** First guesses, to confirm with free keyword tools
  (Google Keyword Planner, Google Trends, then Search Console after launch):

  | Page                | Main search phrase                       |
  | ------------------- | ---------------------------------------- |
  | Custom software     | software development company Mombasa     |
  | Container yard case | container yard management system         |
  | Websites & web apps | web design and development Mombasa       |
  | NexiHR              | HR and payroll software Kenya            |
  | NexyPOS             | POS system Kenya                         |
  | PAYE calculator     | PAYE calculator Kenya / net salary Kenya |
  | Accounting          | accounting services Mombasa              |
  | Tax                 | tax consultants Mombasa / KRA returns    |
  | Audit & Assurance   | systems audit / internal audit Kenya     |
  | Data protection     | ODPC registration Kenya                  |
  | Security systems    | CCTV installation Mombasa                |
  | Solar               | solar installation Mombasa               |
  | Cloud, networks, IT | IT support Mombasa / structured cabling  |

- **Blog for search:** about 2 posts a month in four categories: Engineering, Tax & Accounting,
  Compliance (ODPC, KRA) and Company News. The first posts: an eTIMS guide for small businesses,
  ODPC registration step by step, this year's PAYE and payroll deduction changes, and "How we built a
  container yard system".
- **Launch tasks:** redirect the old `sitemap.php` and any old addresses, verify Google Search
  Console and Bing, submit the sitemap, and update the Google Business Profile (the biggest local lever).

## 9. Speed and mobile

Targets for every page on a mid-range phone over 4G:

- **Loading:** largest content shown in under 2 s, layout shift under 0.05, input response under 200 ms.
- **JavaScript budget:** under 100 KB compressed per page, interactive parts included.
- **Images:** responsive sizes in WebP/AVIF, lazy below the fold, the hero image loaded first.
- **Screen widths checked:** 360, 390, 768, 1024 and 1440 px, plus dark mode, before every merge.
- **Touch first:** every hover effect has a tap equivalent, and tap targets are at least 44 px.

## 10. Branches

- **`nexify`** (this branch): Nexify's theme, its unique components (swoosh line, live product
  previews, PAYE calculator, KRA calendar), content and its own docs. It is created from `demo`.
- **`demo`**: anything any client could use is built here first, then merged into `nexify`:
  - case studies;
  - blog upgrades;
  - the service page template with schema;
  - responsive images and self-hosted fonts;
  - a web app manifest, so the site installs on phones with the Nexify icon;
  - a WhatsApp number in Site settings, with a WhatsApp button on phones;
  - menus with dropdown columns, group headings and one-line descriptions;
  - multi-step forms;
  - quick search;
  - page transitions;
  - lazy-loaded interactive blocks.
- **`main`**: the intern's branch, never touched.

Rule of thumb: if a second client would want it, it belongs on `demo`.

## 11. Milestones

| #   | Milestone               | What happens                                                                                                                                                                                                                                                                                                                        | Branch        |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| N0  | Brand setup (done)      | SVG logo set (full colour, dark background, one colour, favicon, home-screen icon, share image), Nexify colour preset for light and dark, fonts                                                                                                                                                                                     | nexify        |
| N1  | Design concepts (done)  | 3 clickable home page concepts with real content → A chosen → [design rules](design-rules.md) (type scale, spacing, components, motion)                                                                                                                                                                                             | nexify        |
| N2  | Reusable features       | Case studies, blog upgrades (categories, authors, reading time, contents list, code highlighting, related posts, RSS, automatic share images), service template with schema, responsive images, self-hosted fonts, web app manifest, WhatsApp button, dropdown menus with columns, multi-step forms, quick search, page transitions | demo → nexify |
| N3  | Build the Nexify design | Swoosh line, live previews, home, services, products, work, about and team, contact, project planner                                                                                                                                                                                                                                | nexify        |
| N4  | Free tools (done)       | PAYE / net salary calculator and KRA deadlines calendar, with rates kept in the CMS and tests against KRA's published examples                                                                                                                                                                                                      | nexify        |
| N5  | Content (done)          | All content as seed data, loaded into the CMS by `npm run seed` and edited there from then on: services from the profile, products, 3–5 case studies, about and team, legal pages, the first 4 blog posts, SEO title and description on every page                                                                                  | CMS           |
| N6  | Quality pass            | Lighthouse, accessibility, every screen size, dark mode, link check, review on a staging address (kept out of Google)                                                                                                                                                                                                               | nexify        |
| N7  | Launch                  | Server setup (M8.2–M8.3), DNS switch, redirects, Search Console, Google Business Profile, a week of monitoring                                                                                                                                                                                                                      | server        |

N2, N3 and N4 can overlap. Launch needs the server work from the main plan (M8.2 and M8.3).

**N2 steps** (each built on `demo`, then merged into `nexify`):

| #     | Step                                                                                                   | Status |
| ----- | ------------------------------------------------------------------------------------------------------ | ------ |
| N2.1  | Opening hours as rows of days and times (Saturday is one more row), WhatsApp number and button         | Done   |
| N2.2  | The seed uploads the logo, favicon and share image, so all content loads into the CMS                  | Done   |
| N2.3  | Dropdown menus with columns, group headings and one-line descriptions; collapsible phone menu          | Done   |
| N2.4  | Self-hosted fonts and a web app manifest (home-screen icon)                                            | Done   |
| N2.5  | Case studies: collection, `/work` with filters, `/work/<project>`, a Case studies block                | Done   |
| N2.6  | Service page template with schema; the 15 Nexify services written and in the Services menu             | Done   |
| N2.7  | Blog upgrades: categories, authors, reading time, contents list, code highlighting, related posts, RSS | Done   |
| N2.8  | Responsive images and automatic share images                                                           | Done   |
| N2.9  | Quick search (Ctrl/⌘ K)                                                                                | Done   |
| N2.10 | Multi-step forms (the project planner)                                                                 | Done   |
| N2.11 | Page transitions and lazy-loaded interactive blocks                                                    | Done   |

**N3 steps** (reusable parts built on `demo` first):

| #    | Step                                                                                                        | Status |
| ---- | ----------------------------------------------------------------------------------------------------------- | ------ |
| N3.1 | Editorial typography as a theme option (Fraunces headings, mono labels, _starred words_ in headings)        | Done   |
| N3.2 | Products: collection, `/products`, `/products/<product>`, a Products block with a live preview              | Done   |
| N3.3 | Client logo strip, services in tabs, closing call to action with phones, email and hours, swoosh line       | Done   |
| N3.4 | Home page in 7 sections; the logo mark draws itself in the hero; menu with Products, Services and Resources | Done   |
| N3.5 | About page: PEACE values, leaders, industries, how we work                                                  | Done   |
| N3.6 | Contact page                                                                                                | Done   |

**N4 steps** (built on `demo`, then merged into `nexify`):

| #    | Step                                                                                               | Status |
| ---- | -------------------------------------------------------------------------------------------------- | ------ |
| N4.1 | Settings → Tax tools: PAYE bands, relief, NSSF, SHIF, Housing Levy, deadline rules, extra holidays | Done   |
| N4.2 | PAYE calculator block and `/paye-calculator` (works without scripts, `?pay=` can be shared)        | Done   |
| N4.3 | Tax deadlines block, `/tax-deadlines` and the calendar file `/tax-deadlines.ics`                   | Done   |
| N4.4 | Menu: Blog becomes Resources (Blog, PAYE calculator, KRA deadlines); both tools in the footer      | Done   |

**N5 steps** (content only, on `nexify`):

| #    | Step                                                                                                                                                                                          | Status |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| N5.1 | Search title (with the company name added, at most about 60 characters) and description (70–160) on every page, service, product, case study and post; checked by `tests/content-seo.test.ts` | Done   |
| N5.2 | Terms of use written for Nexify (the free tools are a guide, not tax advice; Kenyan law); privacy policy dated, with WhatsApp and the tax tools                                               | Done   |
| N5.3 | Three blog posts by Catherine Mamba: how PAYE is worked out, the 9th and the 20th deadlines, NSSF Year 4. Figures from the tested calculator and published sources only                       | Done   |
| N5.4 | Whole seed loaded into an empty database in production mode (pages, 15 services, 2 products, 3 case studies, 4 posts, tax tools)                                                              | Done   |

**N6 steps** (fixes on `demo`, merged into `nexify`):

| #    | Step                                                                                                                                                                                                                                                                                                                           | Status                                                         |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| N6.1 | Sections lower on the page animate in when scrolled to. The 3-second safety net now applies only when scripts load late or not at all                                                                                                                                                                                          | Done                                                           |
| N6.2 | CI green again: a hex colour in the logo strip had failed the token check since N3.3                                                                                                                                                                                                                                           | Done                                                           |
| N6.3 | Speed: scripts and styles stored compressed (gzip and brotli); a block's code downloads only when it comes near the screen. Nexify home on a simulated phone: performance 44 before, 64–71 after, 71–78 when pages are compressed as production will send them (commit 593946a says "44 → 71": those are these Nexify figures) | Done                                                           |
| N6.4 | Lighthouse: 100 for accessibility, best practices and SEO on 8 pages. Slider dots 24 px; the logo link is named by its text                                                                                                                                                                                                    | Done                                                           |
| N6.5 | Every page at 360, 390 (dark), 768, 1024 and 1440 px, light and dark: no sideways scroll. Full menu from 1024 px; 44 px tap areas on touch screens                                                                                                                                                                             | Done                                                           |
| N6.6 | Review on a staging address                                                                                                                                                                                                                                                                                                    | Not done: the first install goes straight on nexify.co.ke (N7) |

**N7 steps:**

| #    | Step                                                                                                                                                                                                                                                                                                                                                                                                       | Status      |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| N7.1 | CI builds Nexify's own images: `ghcr.io/nexisoft/lab-nuxt-web:nexify` and `lab-nuxt-cms:nexify` (plus a `sha-…` tag per commit)                                                                                                                                                                                                                                                                            | Done        |
| N7.2 | `deploy/site/`: compose file for a server that already runs PostgreSQL and Nginx Proxy Manager, settings templates, `make-secrets.sh`, `backup.sh`. Steps in [`docs/deployment.md`](../deployment.md)                                                                                                                                                                                                      | Done        |
| N7.3 | First content: the seed loaded into an empty database, the seed's admin user removed, dumped with the uploads, and test-loaded into a fresh database owned by a non-admin user. Whole install rehearsed on a stand-in server with the same compose file and commands: all pages, images, backup and memory (site 62 MB, CMS 79 MB) fine; it found the empty client logo strip (CMS CORS), fixed in 59e3c89 | Done        |
| N7.4 | Installed on 11 December 2026 in `/srv/sites/nexify` next to the existing PostgreSQL 16 and Nginx Proxy Manager. All pages, links, images and the CMS checked from outside                                                                                                                                                                                                                                 | Done        |
| N7.5 | DNS for nexify.co.ke, www and cms. (points at the server since 11 December); HTTPS in Nginx Proxy Manager; pages arrive compressed, www goes to nexify.co.ke. Force SSL and HTTP/2 on both proxy hosts since 14 December: http:// addresses forward to https://                                                                                                                                            | Done        |
| N7.6 | Redirects from the old site's addresses: /sitemap.php and /index.php (content update 20261214_090000; the old site is not in the Internet Archive, so no other old addresses are known). Search Console verified on 14 December by the meta tag (Site settings → SEO); sitemap to submit. CMS images cached, CMS robots.txt. Left: Google Business Profile, daily backups, a week of monitoring            | In progress |
| N7.7 | Deploy on every push: `deploy.sh` (backup, health check, automatic rollback) and the CI deploy job, tested here with broken releases. Switched on 11 December 2026 with the steps in [`docs/deployment.md`](../deployment.md), section 6                                                                                                                                                                   | On          |
| N7.8 | Feedback round 2 (13 December 2026): services in six groups (Security & Communication, Green Energy), four new systems as products, five clients by name, industries as a moving strip, light theme first, bolder labels, a picture for every service. Shipped as a one-time content update (`cms/content-updates/2026-12-nexify-round-2/`)                                                                | Done        |

## 12. Source material and privacy

- **This repository is public.** The company profile includes the incorporation certificate, the
  registry extract and the KRA PIN certificate, so it must never be committed. The same goes for
  client logos and screenshots: they go into the CMS media library, not into git. These files, and
  the image copies the concepts use (`concepts/media/`), are listed in `.gitignore`.
- **Screenshots to retake before publishing:** the container yard chart shows test entries
  (a "null" shipping line), and the repair shop dashboard shows KES 0 totals. Clean demo data and the
  same browser size for every shot will make them look like one set. We'll show them in device frames.
- **Client permission:** all clients are OK to be named and shown (4 December 2026). So their logos
  can go into the repository as seed images. Screenshots go in only once they're retaken with clean
  demo data, because the current ones can show real customer data.

## 13. Needed from you

Nothing blocks N2 or N3. Later:

- [ ] **Social media links.**
- [ ] **Case study numbers (optional):** before and after for each system, the stack and a client
      quote. The checklist is in [`content/case-studies.md`](content/case-studies.md). Plus the
      addresses of client websites you built.
- [ ] **Better leader photos,** uploaded in the CMS when ready.
- [ ] **Show "from KSh …" prices** on any service? Optional.
- [x] **Server:** PostgreSQL and Nginx Proxy Manager already run in Docker; you run the commands
      and change the DNS for nexify.co.ke and cms.nexify.co.ke.
- [ ] **A GitHub token** that can only read packages, so the server can pull the images.
- [ ] **The old site's addresses** (if a site runs on nexify.co.ke now), so old links forward to the new pages.

## 14. Decisions

| Date       | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-04 | Order on the site: Software & Technology, then Accounting & Tax, then Audit, then People, Data & Growth                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-12-04 | Proof: case studies and an engineering blog. Look: light and clean, with dark mode                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-12-04 | Keep HR, company secretarial and data protection                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-04 | Redraw the logo as SVG (done in N0). Colours from the logo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-04 | Team section: the two directors for now. Spelling: **Catherine** Mamba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-04 | Office address from the profile: Ali Chakera Legal Mansion, Room G15, Nkrumah Road, Mombasa                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-12-04 | Advertise statutory audits: Nexify holds the certificate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-04 | NexyPOS links to `www.kinlydin.co.ke/NexyPos/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-12-04 | Testimonials: a sliding strip of client logos for now; quotes can be added later                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-04 | Case study format and drafts: [`content/case-studies.md`](content/case-studies.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-12-04 | Design: concept A (Editorial). Fraunces headings, Inter text, pill buttons                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-04 | WhatsApp: +254 723 602 705                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-04 | Opening hours: Monday to Friday, 9 am to 5 pm. Closed on Saturdays; hours are a CMS setting                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-12-04 | All clients are OK to be named and shown. Full name: Dr Nadia Beauty Spa & FeNa Clinic                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-04 | Products first; case studies shorter. Clean layouts, short pages, easy menus                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-04 | A multi-page site. All content is seed data, editable in the CMS. Leader photos updated in the CMS later                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-04 | No AI slop in copy or design: checklist in [`design-rules.md`](design-rules.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-12-07 | Project planner at `/start-a-project` (3 steps). The header button stays on Contact, so service pages keep pre-filling the service; the planner is linked from the home page. Budget ranges in the planner are a question to the client, not our prices: please check them                                                                                                                                                                                                                                                                                    |
| 2026-12-07 | Small green text (labels, links) uses #157A20: the logo green #1B8E26 is 4.05:1 on white, below the 4.5:1 needed. The logo keeps its own green. Headings use the editorial style from concept A                                                                                                                                                                                                                                                                                                                                                               |
| 2026-12-07 | Products: NexiHR and NexyPOS pages written only from what the two product sites say (modules, features, trial, countries). The NexiHR preview's Returns screen shows NSSF and Housing Levy with both shares, as remitted. Product prices are not shown                                                                                                                                                                                                                                                                                                        |
| 2026-12-07 | Client logos: a slow moving strip in one colour, from the six transparent logos (Strobell, Stonefield, Last Moran, Tileland, Nairobi Homes, Dr Nadia). It stops on hover or focus, has a pause button, and stands still for visitors who ask for less motion                                                                                                                                                                                                                                                                                                  |
| 2026-12-07 | Second phone +254 704 225 285 shown next to +254 723 602 705 (closing section, contact block, footer). WhatsApp stays on +254 723 602 705                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-07 | For N6: the scroll-reveal effect shows every section after 3 seconds as a safety net, so sections lower on the page appear without animating. Revisit in the quality pass (fixed in N6.1)                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-07 | Menu: Products, Services, Work, About, Blog, with a "Contact us" button (Home and Contact left out: the logo and the button cover them). Blog becomes a Resources menu once the PAYE calculator and KRA deadlines exist (N4). The hero's second button opens the project planner. Footer: About us, Products, Services, Our work, Contact; Blog, Plan a project; legal pages                                                                                                                                                                                  |
| 2026-12-07 | About page from the company profile: story (incorporated January 2025), mission and vision in plain words, the PEACE values, both directors with the profile photos (small, so shown small and tinted purple until better ones are uploaded in the CMS), industries. The four "How we work" steps are our own wording: please check them                                                                                                                                                                                                                      |
| 2026-12-07 | PAYE calculator: rates from February 2026 (bands up to 24,000 / 32,333 / 500,000 / 800,000 at 10 / 25 / 30 / 32.5 / 35 %, relief 2,400, NSSF Year 4 at 6 % up to 9,000 and 108,000, SHIF 2.75 % with a 300 minimum, Housing Levy 1.5 %), all editable in Settings → Tax tools. SHIF and the Housing Levy are taken off pay before PAYE, as KRA's public notice on the Tax Laws (Amendment) Act 2024 says (from 27 December 2024); each is a tick box in the CMS                                                                                               |
| 2026-12-07 | KRA deadlines: PAYE, NSSF and SHIF on the 9th; Housing Levy on the 9th working day; VAT, turnover tax and monthly rental income tax on the 20th; instalment tax in months 4, 6, 9 and 12 and the company tax balance on 30 April (December year end); company return 30 June; individual return 30 April from 2027 (Finance Act 2026). A date on a weekend or public holiday is shown on the working day before (usual practice, KRA gives only the date): please confirm. Idd-ul-Fitr and Idd-ul-Adha have to be added in Settings → Tax tools once gazetted |
| 2026-12-07 | Menu: Blog became Resources (Blog, PAYE calculator, KRA deadlines). Both tool pages end with a short call to action: payroll on the calculator, tax services on the deadlines page                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-12-07 | Blog posts use only facts we could source: KRA's notice on the Tax Laws (Amendment) Act 2024 (SHIF and the Housing Levy off pay before PAYE), the NSSF Year 3 and Year 4 limits (PwC, NSSF, KPMG), the Finance Act 2026 move of individual returns to 30 April. All three are under Catherine Mamba's name: she should read them before launch                                                                                                                                                                                                                |
| 2026-12-07 | Terms of use and privacy policy are plain-language drafts, not reviewed by a lawyer. Since Nexify offers data protection services, the team should review both before launch                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-07 | The PAYE calculator does not put the salary in the address (analytics and history would record it); "Work it out" moves focus to the result. Without scripts the form still sends `?pay=`                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-07 | Server: the site and the CMS join the Docker network PostgreSQL and Nginx Proxy Manager are on, with fixed addresses; no ports published. Nexify gets its own database and user. You run the server commands                                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-07 | The first content is the seed, made on a development machine (database dump + uploads) and loaded before the CMS's first start. The CMS then asks for the first admin user                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-07 | No separate staging address for now: the first install goes on nexify.co.ke and cms.nexify.co.ke                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-12-07 | Daily backups (database and uploads, 14 days) from the first install, as the main plan asked for backups before go-live                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-12-07 | Full menu from 1024 px (narrower screens use the menu button); links and buttons get a 44 px tap area on touch screens                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-11 | Every green push to `nexify` deploys itself once the first install works. A push changes code only; content lives in the CMS. The GitHub key can only run `deploy.sh`, and only the `nexify` branch can use it                                                                                                                                                                                                                                                                                                                                                |
| 2026-12-13 | Services in six groups: Software & Technology; Security & Communication (CCTV and access control, cybersecurity, VoIP); Green Energy (solar); then Accounting & Tax, Audit & Assurance, People, Data & Growth. VoIP is not security, so the group is named for both                                                                                                                                                                                                                                                                                           |
| 2026-12-13 | Hotel, hospital, school and rental management systems are products with plain names until they get their own. No demo screenshots: the pages draw a preview from demo data. Tebek Properties and Greenhouse Property are named on the rental page                                                                                                                                                                                                                                                                                                             |
| 2026-12-13 | The site opens in the light theme; dark only when a visitor picks it (it used to follow the device, which showed the dark version to phones in dark mode)                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-12-13 | Moving strips only for clients and industries: slow, with a pause button, and still for visitors who ask for less motion. Clients without a logo show as names                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-12-13 | Content changes for the live site ship as one-time content updates (a migration plus files), not by hand in the CMS. They fill empty spots only                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-12-13 | Exception to "empty spots only": a stand-in picture we put somewhere ourselves may be swapped for the right one, but only while it is still that exact file (custom software had the old technology drawing with solar and a camera; business growth had the HR picture)                                                                                                                                                                                                                                                                                      |
| 2026-12-13 | Products show a picture of their screen instead of the preview drawn from text (asked for on 13 December). The six pictures are drawn, not real screenshots: demo data marked "Demo data", payroll rows worked out with the site's PAYE code, made-up businesses and people. A real screenshot (with clean data) uploaded in the CMS replaces a drawing; without a picture the text preview still shows. Trade-off: on phones the small text in a picture is hard to read                                                                                     |
| 2026-12-14 | Goal: more than 200 clicks a month from Google (Search Console, Performance). Expected in 3 to 6 months, from the tax tools and guides, the Google Business Profile and the service pages; the site went live on 11 December                                                                                                                                                                                                                                                                                                                                  |
| 2026-12-14 | No Cloudflare for now. The server is in France (about 0.65 s to the first byte from Kenya) and Cloudflare's Mombasa and Nairobi servers would cut that, but speed weighs little in Google's ranking and a new site has no visitor data for it yet, while moving DNS puts the email records at risk. Look again if Search Console's speed report flags pages, if attacks start, or for visitor statistics (Cloudflare Web Analytics works without moving DNS)                                                                                                  |
| 2026-12-14 | CMS images: browsers keep them a day and use the kept copy for a week while fetching a fresh one (not "immutable": a file replaced under the same name shows within a day). The CMS address has a robots.txt that lets search engines fetch uploaded images only                                                                                                                                                                                                                                                                                              |
| 2026-12-23 | The home page shows all three practices, not mostly software. The banner has a slide each for Technology, Accounting & Tax and Audit & Assurance, with named buttons instead of dots, under a heading that stays and is the page's main heading ("Software, accounting and audit in Mombasa"). A "Three practices, one firm" section follows the client logos. Banner pictures are drawn, with demo data, and have their own phone versions. The "What we do" tabs further down stay for now                                                                  |
| 2026-12-23 | Christmas starts at once instead of on 25 December and runs to the end of 26 December: gold and white snow instead of confetti, string lights under the menu, its own banner slide, a green announcement bar with a WhatsApp link. The start date and effect had been set by hand in the CMS; changing them was approved. Everything is editable under Campaigns → Christmas                                                                                                                                                                                  |
| 2026-12-23 | A banner slider's height is a minimum: a slide with more words than fit makes it taller instead of overlapping the heading or the buttons                                                                                                                                                                                                                                                                                                                                                                                                                     |
