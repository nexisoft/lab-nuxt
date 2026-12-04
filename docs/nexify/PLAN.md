# Nexify website redesign: plan

The new nexify.co.ke, built on this boilerplate. Status: **draft, waiting for approval**.

## 1. Goal

A site that makes a visitor think "I want exactly this": clean, fast and memorable, and proof that
Nexify builds software at a senior level. It must also win on Google and be easy to blog on often.

Success looks like:

- Lighthouse 95+ on mobile for every page type (performance, accessibility, best practices, SEO).
- Page 1 on Google for our main local searches within 6 months (see section 6).
- Enquiries come from the site every month, and we know which page sent them.
- Publishing a blog post takes an editor 15 minutes, with no developer.

## 2. What we're replacing

The current site (checked on 4 December 2026) is one long page with anchor links:

- **No supporting pages:** no service pages, portfolio or blog, so Google has almost nothing to rank.
- **No proof:** no case studies, testimonials or numbers, and only one client logo.
- **Placeholders and slips:** the Terms, Privacy and Cookie links go nowhere. That's risky for a company
  that sells data protection. There are typos in the values ("Perfomance", "Apreciation"), and the
  email is a Gmail address.
- **SEO:** no `sitemap.xml` (robots.txt points at `sitemap.php`), and no structured data for a local business.

What stays: the company story, mission, services, team, address and contact details. They get
rewritten and fixed, not thrown away.

## 3. Positioning and order

Software first, so the site shows what we build. Then the business services, in this order:

1. **Software & IT**: custom software, websites and web apps, IT support and managed IT,
   networks and cybersecurity, IT consulting.
2. **Accounting & Tax**: bookkeeping, management accounting, tax (KRA, eTIMS).
3. **Audit & Assurance**.
4. **More business services**: HR and payroll, company secretarial, data protection (ODPC).

The proof is **case studies** and an **engineering blog** written by us, beside business and tax
articles for clients.

## 4. Look and feel

**Light, clean, with dark mode.** Calm off-white pages, one strong colour, big confident headings,
plenty of space, and motion that's subtle and purposeful.

**Colours from the logo:**

| Role                       | Light mode | Dark mode | Why                                                                          |
| -------------------------- | ---------- | --------- | ---------------------------------------------------------------------------- |
| Brand (buttons, links)     | `#3E2961`  | `#A78BFA` | The logo purple: 12.4:1 with white, very readable                            |
| Accent (highlights, icons) | `#1B8E26`  | `#4ADE80` | The logo green. White text on it is only 4.25:1, so not used for button text |
| Green button (if wanted)   | `#157A20`  | `#4ADE80` | Slightly darker green: 5.5:1 with white                                      |
| Page background            | `#FAF9FC`  | `#0F0B1A` | Off-white with a hint of purple / deep purple-black                          |

**Fonts:** one distinctive heading font (Space Grotesk or Outfit) with Inter for body text. Both are
self-hosted, so no Google request slows the first paint.

**Signature details** (what makes it ours, not a template):

- The **swoosh from the N logo** as a repeating shape: the hero, section edges and the card hover line.
- **Results as numbers** on every case study ("load time 4.1 s → 0.9 s").
- **The site itself as a case study**: built in-house, open stack, with its Lighthouse scores shown live.
- Small "engineering" touches: code-styled labels, a clean architecture diagram on case studies.

**References (ideas, not copies):** Awwwards agency Sites of the Day, Tiller (a B2B SaaS agency),
Goji Labs (clear service split) and Snipp Studio (only the portfolio is in colour). ThemeForest
templates are paid and their licence forbids copying the design, and our rule is free tools only.
So we take ideas from them and build our own. The Framo page blocks automated reading:
**tell me what you liked about it** (layout, motion, colours?) and I'll build that idea in.

**First design step:** I make **3 home page concepts** as quick clickable mock-ups. You pick one,
or mix them, before any real building starts.

## 5. Pages

```
/                         Home
/services                 All services
/services/<service>       One page per service (about 12): the main SEO landing pages
/work                     Case studies
/work/<project>           One case study: problem → approach → result, stack, screenshots
/blog                     All posts, filter by category (Engineering · Business & Tax · News)
/blog/<post>              Post, with author, reading time, contents list, related posts
/blog/category/<cat>      Category pages (also indexed)
/about                    Story, mission, values, team, how we work
/contact                  Form, WhatsApp, phones, map, hours
/privacy /terms /cookies  Real legal pages (templates already in the boilerplate)
```

**Home page, top to bottom:** hero with one clear promise and "Start a project" / "See our work"
→ client logos → the three main services as large cards, plus the smaller ones → 2–3 featured case
studies with numbers → how we work (Discover → Design → Build → Support) → testimonials → latest
blog posts → closing call to action.

## 6. SEO (built in from the start)

Already in the boilerplate: sitemap, robots.txt, canonical links, Open Graph tags, JSON-LD,
redirects, staging kept out of Google, Lighthouse and link checks in CI.

Added for Nexify:

- **Local business data:** `ProfessionalService` with the Mombasa address, hours, phones and map
  position. The same name, address and phone everywhere, matching the Google Business Profile.
- **Structured data per page:** `Service` on service pages, `BlogPosting` with the author on posts,
  breadcrumbs everywhere, and `Review` only for real reviews.
- **One main search phrase per page**, for example:

  | Page                 | Main search phrase                    |
  | -------------------- | ------------------------------------- |
  | Software development | software development company Mombasa  |
  | Websites & web apps  | web design and development Mombasa    |
  | Accounting           | accounting services Mombasa           |
  | Tax                  | tax consultants Mombasa / KRA returns |
  | Audit & Assurance    | audit firms in Mombasa                |
  | Data protection      | ODPC registration Kenya               |

  We confirm the final list with a free keyword tool before writing the pages.

- **Blog for search:** about 2 posts a month. Engineering posts show skill, and business posts answer
  what clients search for: KRA deadlines, eTIMS, ODPC compliance, choosing software.
- **Launch tasks:** redirect the old `sitemap.php` and any old addresses, verify Google Search
  Console and Bing, submit the sitemap, and update the Google Business Profile (the biggest local lever).

## 7. Speed and mobile

Targets for every page on a mid-range phone over 4G:

- **Loading:** largest content shown in under 2 s, layout shift under 0.05, input response under 200 ms.
- **JavaScript budget:** under 100 KB compressed per page. Animations are CSS, and they stop for
  people who ask their device for less motion.
- **Images:** responsive sizes in WebP/AVIF, lazy below the fold, the hero image loaded first.
- **Screen widths checked:** 360, 390, 768, 1024 and 1440 px, plus dark mode, before every merge.

## 8. Branches

- **`nexify`** (this branch): Nexify's theme, its unique components, demo content and its own
  docs. It is created from `demo`.
- **`demo`**: anything any client could use is built here first, then merged into `nexify`.
  That covers case studies, blog upgrades, service page schema, responsive images and self-hosted fonts.
- **`main`**: the intern's branch, never touched.

Rule of thumb: if a second client would want it, it belongs on `demo`.

## 9. Milestones

| #   | Milestone               | What happens                                                                                                                                                                                                                    | Branch        |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| N0  | Brand setup             | Nexify preset from the logo colours, logo as a crisp SVG, favicon, fonts                                                                                                                                                        | nexify        |
| N1  | Design concepts         | 3 home page mock-ups → you choose → final design rules (type scale, spacing, components)                                                                                                                                        | nexify        |
| N2  | Reusable features       | Case studies ("Work"), blog upgrades (categories, authors, reading time, contents list, code highlighting, related posts, RSS, automatic share images), service page template with schema, responsive images, self-hosted fonts | demo → nexify |
| N3  | Build the Nexify design | Hero and signature components, home, services, work, blog and about pages in the chosen design                                                                                                                                  | nexify        |
| N4  | Content                 | Services rewritten, 3–6 case studies, about and team, legal pages, the first 4 blog posts, SEO title and description on every page                                                                                              | CMS           |
| N5  | Quality pass            | Lighthouse, accessibility, every screen size, link check, review on a staging address (kept out of Google)                                                                                                                      | nexify        |
| N6  | Launch                  | Server setup (M8.2–M8.3), DNS switch, redirects, Search Console, Google Business Profile, a week of monitoring                                                                                                                  | server        |

N2 and N3 can overlap. Launch needs the server work from the main plan (M8.2 and M8.3).

## 10. Needed from you

- [ ] **Case studies:** 3–6 projects. For each: the client (or "a Mombasa logistics firm"), the problem,
      what we built, the stack, results in numbers, screenshots, and permission to show it.
- [ ] **Testimonials and logos**, with permission.
- [ ] **Team photos.** Real ones beat stock. A phone and good daylight are enough to start.
- [ ] **The company email** on the domain, for the site and the contact form.
- [ ] **The logo as a vector file** (SVG, AI or PDF), if you have it. If not, I can redraw it as an SVG.
- [ ] **What you liked about Framo**, or other sites you like.
- [ ] **Confirm the service list**: keep HR, secretarial and data protection? Show "from KSh …" prices?
- [ ] **Server details and a staging address** (needed for M8.2).
