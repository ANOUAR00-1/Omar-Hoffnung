# Admin Pages — Control Plan

**Status:** implemented through Phase 7. See *Build status* below.
**Scope:** every public section, hero to last, on every route, plus the shared chrome.
**Design contracts:** `DESIGN.md` (public) and `DESIGN.admin.md` (console) stay authoritative. This plan adds no new visual language.

## Build status

| Phase | State | Notes |
|---|---|---|
| 0 — Registry foundation | **Done** | `pageRegistry.ts` is the source of truth. Roots `k.`, `s.`, `v.`, `q.` and page image slots are live. Registry tests cover every page in FR/EN/AR. |
| 1 — Hero conversion | **Done** | All nine public pages read `useLandingCopy` / `useLandingImages` through `usePublicLocale`. Hero overrides and photo slots round-trip on every route. Contact gained its approved hero photo slot. |
| 2 — Interior body copy | **Done** | Pages were already hook-based after Phase 1. `ContactForm` now reads `q.contact.*` (drawer and page share it), with localized validation messages. Section extraction is deferred to Phase 4, where composition needs it; doing it earlier would add DOM risk with no visible gain. |
| 3 — Copy extraction | **Done** | Home reads `k.courseInfo` / `k.schedules` through the resolver (it previously bypassed them), the billing period and cohort labels are authored copy, and the video band chrome includes its placeholder text. Video cards only render once an entry has a `youtubeId`, so demo identities never reach visitors; the panel stays hidden until real clips are added. The Contact FAQ is five questions in all three languages and fully registered. |
| 4 — Composition | **Done** | `src/store/pageLayout.ts` (`oh-page-layout` v1), `src/lib/pageLayout.ts` (pure resolver) and `src/components/layout/PageSections.tsx` are live. Every public page renders through its resolved order/hidden list, with pinned heroes and closing CTAs, required sections never hidden, unknown/duplicate ids dropped, and registry additions appended. The blog newsletter became its own band; the home video modal follows its plates rather than the composition. 13 new tests cover the engine, sanitizer and store. |
| 5 — Server and publish | **Done** | `pages` is a validated sparse document in `server/documents.ts` and flows through the existing PUT/GET/revision machinery. All five published stores carry a persisted `dirty` flag; `loadPublicContent()` skips dirty namespaces, re-checks at apply time, and short-circuits for `?preview=1`. Publish/pull clear dirty only on full success. Server, client, hydration and publish→render tests added. |
| 6 — Console screens | **Done** | `/admin/pages` list and `/admin/pages/:pageId` editor, shared `CopyField`, keyboard ↑/↓ reorder, hide toggle, separate confirmed resets, `?preview=1` links and a publishing deep link. `copy.pages.*` labels (page names + section ids) are complete in FR/EN/AR and guarded by a parity test. `/admin/landing` redirects to `/admin/pages/home`. |
| 7 — QA and docs | **Done** | Dead exports and retired selectors removed; docs updated; full gates green. Browser QA covered 24 public route × locale cases plus console edit/reorder/hide/RTL. |

**Decisions resolved:** composition (reorder + hide) is in scope; the Contact hero photo slot is approved; real testimonial videos exist, so the demo entries stay replaceable. The video bands are *not* layout-hidden: the component renders them only when an entry has a real `youtubeId`, so a real clip appears without any operator action and demo identities never reach visitors.

**Pages UI simplification:** the list has one primary `Edit page` per card; the detail header has only `Open page`, a publish status chip (never “Published” in demo mode) and a quiet link to Settings → Publication. Three notices became one, and per-section up/down/hide/two-reset controls became one labelled Actions menu (`AdminRowMenu`). Expanded sections use path-derived field groups in a real tablist with 5–10 fields per panel, so the 70-field prospectus no longer renders as one scroll. `tests/fieldGroups.test.ts` proves every registry field lands in exactly one group.

The Home hero uses the same pattern: each slide is one tab with only its 7–8 real fields (eyebrow on slide 1, headline, highlight, copy, two button labels, image and alt text). CTA destinations, slide notes, photo labels and slider accessible names go to one final Advanced tab. Nothing was removed from the registry — technical fields are still editable, just out of the way. Every other section follows the same rule: an Advanced tab is appended whenever it has `aria`, `ctaTarget`, `photoLabel` or hero-note fields, so the first tab is always real content.

**Image uploads:** the media picker in every image field has an **Upload image** action. Files are resized client-side (`frontend/src/lib/imageUpload.ts`) into bounded WebP/JPEG data URLs, stored as media entries, and immediately applied to the field. `isUsableImageLink` accepts only http(s) and bounded raster data URLs; the server validates the same shapes, so uploads publish with the landing and media documents.

**Local testing:** in development, `/admin/pages` has a **Demo data** menu holding Seed/Clear (old two header buttons were removed). `src/lib/demoSeed.ts` writes clearly labelled QA copy for every registered field in FR/EN/AR plus reordered/hidden layouts for ten pages, with `dirty: true` so the working-copy guard can be exercised. It never invents prices, figures or identities, and it keeps the video bands visible with a Creative-Commons sample clip. Both buttons are `import.meta.env.DEV`-only and require confirmation.

---

## 1. Goal

The operator should be able to open the console, pick any public page, and control it end to end:

- **Copy** — every authored string and image slot on that page, in FR / EN / AR.
- **Composition** — the order of the page's sections, and whether each one appears at all.
- **Safety** — an empty field always falls back to the authored text; a hidden section can always be restored; no edit can invent content, break a layout, or reach visitors until published.

Today the console controls roughly one third of this: the homepage copy, four collections, the blog, media, messages, and site settings. Interior pages render raw authored modules, so their text never reaches the console at all. That is the gap this plan closes.

### The operator's loop after this plan

1. Open **Pages**, pick *À propos*.
2. Edit the hero kicker, title, lead, both button labels, and the hero photo.
3. Scroll to *Notre histoire*, replace one paragraph, leave the rest untouched.
4. Hide *Valeurs* for now; move *Campus* above *Notre histoire*.
5. Switch to AR, check the same fields, fix the line that runs long in RTL.
6. Open the page in a new tab to see the current working copy, exactly as it will render once published.
7. Publish; the copy and the layout go live together. Clearing any field later restores the authored text.

### What this plan is not

It is not a page builder. The set of section types is fixed in code. The operator can refill a slot, reorder the slots a page already has, and hide one — never create a new kind of block, never edit HTML, never change a component's internal structure.

---

## 2. What the console controls today

| Surface | State | Where |
|---|---|---|
| Homepage copy + images | Sparse per-locale overrides, registry-driven editor | `landingContent` store, `landingRegistry`, `AdminLandingPage` |
| Homepage hero slides (3) | Editable title/body/CTAs/photo | `hero.0…2.*` paths |
| Courses / Stories / Team / Testimonials records | CRUD + draft/published + publish | `adminContent`, `AdminCollectionPage` |
| Blog posts | CRUD + rich text + publish | `adminContent`, `AdminBlogPage` |
| Media library | Upload-by-link, folders, alt text | `mediaLibrary`, `AdminMediaPage` |
| Messages / subscribers | Read, delete, export | `submissions`, `AdminMessagesPage` |
| Settings | General, SEO, theme, languages, publish, users, email | `siteSettings`, `AdminSettingsPage` |
| Nav / footer / contact drawer copy | Overrides apply, only partially registered | `SwissNav`, `SwissFooter`, `ContactDrawer` |

### Storage and publishing today

- `oh-landing-content` v1 → `{ overrides: { fr, en, ar } }`, dotted-path strings.
- `oh-admin-content` v5 → records + blog + activity.
- `oh-site-settings` v4 → general/theme/locales/SEO/email.
- Publishing is explicit: `publishLocal()` walks `localDocuments()` and PUTs each namespace with a revision. The public endpoint projects published documents only.
- The public page applies `data.landing` through `applyRemote`; an absent document leaves authored copy in place.

---

## 3. The gap, precisely

### 3.1 Only four components read overrides

*(Phase 1 closed this gap: every row below now reads the resolver. The table is kept as the audit that justified the work.)*

| Component | Read overrides before Phase 1 |
|---|---|
| `HomePage` | ✅ `useLandingCopy`, `useLandingImages`, `useHeroSlides` |
| `SwissNav` | ✅ `useLandingCopy` |
| `SwissFooter` | ✅ `useLandingCopy`, `useLandingImages` |
| `ContactDrawer` | ✅ `useLandingCopy` |
| `AboutPage` | ❌ `getLandingCopy`, `getContent`, raw `heroImages` |
| `CoursesPage` | ❌ `getLandingCopy`, `getContent`, raw `heroImages` |
| `StoriesPage` | ❌ same + `studentStoriesHeaderData` |
| `TeamPage` | ❌ `getLandingCopy`, `getContent`, raw `heroImages` |
| `TestimonialsPage` | ❌ same + `videoTestimonialsHeader` |
| `BlogPage` | ❌ `getLandingCopy`, `getContent`, `getPhase4Content` |
| `BlogPostPage` | ❌ `getPhase4Content`, `getContent`, post records |
| `ContactPage` | ❌ `getLandingCopy`, `getContent`, `getPhase4Content`, inline locale ternaries |
| `NotFoundPage` | ❌ `getLandingCopy`, `getContent` |
| `ContactForm` | ❌ `getPhase4Content` |

The resolver itself is already general. `useLandingCopy(locale)` returns proxied views over all three authored modules (`l`, `c`, `p`) and handles nested objects, arrays, and string leaves. `landingPathExists` / `landingFieldDefault` read authored defaults. So converting a page is mostly:

1. replace `getContent(locale)` / `getLandingCopy(locale)` / `getPhase4Content(locale)` with `const { l, c, p } = useLandingCopy(locale)`;
2. replace raw `heroImages.x` reads with `useLandingImages(locale)('img.page.x')`;
3. add its sections to the registry.

### 3.2 The registry is homepage-only

`landingSections` names 12 of the homepage's 15 bands, plus nav/footer/drawer. It has no concept of a page. Adding interior pages requires a page dimension without breaking the existing admin editor or the tests that assert every path resolves.

### 3.3 Large copy surfaces live outside the registry

| Source | Used by | State |
|---|---|---|
| `courseInfoData` (A1–B2 prospectus, cards, guarantees) | `HomePage` course band | Trilingual, never registered |
| `groupSchedulesData` (cohorts) | `HomePage` schedules band | Trilingual, never registered |
| `videoTestimonials` | Home + Testimonials video bands | English-only placeholder people, never registered |
| `studentStoriesHeaderData` | `/stories` hero + catalog + modal | Trilingual, hero fields bypass `l.stories` |
| Contact page inline ternaries | `/contact` hero, cards, panel, map, FAQ chrome | Hard-coded in JSX |
| `phase4.blog` / `phase4.contact` | blog toolbar/newsletter, contact FAQ + form | Authored, mostly unregistered |
| `common.*` aria/utility strings | every page | Authored, unregistered |

### 3.4 Composition does not exist

There is no store, schema, or UI for ordering or hiding a section. Sections are literal JSX in source order.

---

## 4. Model

Two independent layers: sparse copy per locale, and a sparse per-page layout (order + visibility).

### Layer A — copy registry

A typed list of editable slots. Each slot:

```ts
export type CopyField = {
  path: string            // dotted path, e.g. 'l.about.storyTag' or 'k.courseInfo.levels.A1.title'
  role: CopyRole          // how the console labels it: 'title' | 'lead' | 'cta' | 'alt' | …
  kind: 'text' | 'textarea' | 'image' | 'select'
  max: number             // server-side string cap, mirrored in the input
  group?: string          // groups repeated items: 'A1' | 'Slide 2' | 'Card 3'
  target?: readonly string[] // for select-kind fields: fixed route choices
}
```

The existing `LandingField` already has this shape. The new type is a rename plus `target`, so the current editor code carries over.

### Layer B — composition registry

```ts
export type PageId =
  | 'home' | 'about' | 'courses' | 'stories' | 'team'
  | 'testimonials' | 'blog' | 'blogPost' | 'contact' | 'notFound'

export type PageSectionDef = {
  id: string                 // stable within its page: 'hero', 'story', 'values', 'campus', 'cta'
  fields: CopyField[]
  required?: boolean         // cannot be hidden; hero and CTA bands
  pin?: 'first' | 'last'     // ordering guard; hero is 'first', CTA is 'last'
  defaultHidden?: boolean    // starts hidden until the operator turns it on
  collection?: AdminCollection // records this section renders, for the console's "manage records" link
}

export type PageDef = {
  id: PageId
  route: string              // '/about', or '*' for the 404
  labelKey: PageId           // admin copy key
  sections: PageSectionDef[] // authored order = default order
}
```

Layout state:

```ts
export type PageLayout = { order: string[]; hidden: string[] }
export type PageLayouts = Partial<Record<PageId, PageLayout>>
```

Rules enforced everywhere (store, admin UI, server, renderer):

- `order` contains every known section id exactly once. Unknown ids are dropped; missing ids are appended in authored order.
- `required` sections cannot be hidden and cannot leave their pinned end.
- `defaultHidden` sections are hidden only while the layout has no entry for their page; once the operator saves a layout, their choice wins.
- Hiding is presentation only: the section component is not mounted, but its ids and copy remain stored.
- Removing a section from code forgets its layout entry. Acceptable and documented in the UI.

### Namespaces

Existing: `l.` landingCopy · `c.` content · `p.` phase4 · `hero.N.` slides · `img.` image slots.

New roots to add to `readAuthored`, `landingPathExists`, and the default-image map:

| Root | Module | Purpose |
|---|---|---|
| `k.` | `landingCourseDetails.ts` | Course prospectus + group schedules |
| `s.` | `studentStories.ts` | Stories hero/catalog/modal copy |
| `v.` | `videoTestimonials.ts` | Video band header + entries |
| `q.` | new `contactPage.ts` | Contact page inline copy |

Image slots keep the `img.` prefix and gain page-scoped keys: `img.about.hero`, `img.about.story`, `img.stories.social`, `img.team.hero`, `img.testimonials.hero`, `img.blog.hero`, `img.contact.*` (none today).

---

## 5. Page and section inventory

Every section below becomes a `PageSectionDef`. "Source" is the authored module the fallback comes from.

### 5.1 Home — `/`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `metrics` | Four animated plates | `l.metrics.*` | already registered |
| 2 | `hero` | Three-slide hero | `c.home.kicker`, `hero.0…2.*` | already registered; `required`, `pin: first` |
| 3 | `facts` | Stats strip | `l.stats.*` | already registered |
| 4 | `about` | Mission + difference | `l.home.aboutSection*`, `mission*`, `difference*` | already registered |
| 5 | `showcase` | Four-photo band | `l.home.showcase*`, `img.showcase.0…3` | already registered |
| 6 | `programs` | Three program cards | `l.home.service1…3*` | already registered (`programs` is the existing id; label it "Programmes") |
| 7 | `course-prospectus` | A1–B2 ledger | `k.courseInfo.*` | **new** |
| 8 | `group-schedules` | Cohort rows | `k.schedules.*` | **new** |
| 9 | `why` | Six reasons + panel | `l.home.why*` | already registered |
| 10 | `journey` | Four-step process | `l.home.process*`, `c.courses.methods.0…2`, `img.journey.*` | already registered |
| 11 | `testimonials` | Carousel / honest empty | `l.home.testimonials*`, `c.testimonials.*` | already registered |
| 12 | `video-testimonials` | Portrait plates + dialog | `v.video.header.*`, `v.video.0…3.*` | **new**; component shows it only once a real `youtubeId` exists (§16) |
| 13 | `visit` | Campus + map + hours | `l.about.locationTag/visitCta/mapCta`, `c.about.location*`, `p.contact.phoneTitle/hours*` | already registered |
| 14 | `faq` | Seven questions | `l.home.faqTitle`, `c.courses.faq.0…6` | already registered |
| 15 | `cta` | Closing band | `l.cta.*`, `c.home.ctaTitle/body` | already registered; `required`, `pin: last` |

### 5.2 About — `/about`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.about.heroKicker/heroPrimary/heroSecondary`, `c.about.title/body`, `img.about.hero` | photo currently `heroImages.students`; `required`, first |
| 2 | `story` | Two-column story | `l.about.storyTag`, `c.about.storyTitle/storyBody`, `c.home.aboutBody`, `img.about.story` | the second paragraph is shared with the homepage today; split into its own path in Phase 3 so editing one page does not silently change the other |
| 3 | `values` | Three value cards | `l.about.valuesTag`, `c.about.valuesTitle`, `c.about.values.0…2` | source: `content.about.values` |
| 4 | `campus` | Address + actions | `l.about.locationTag/visitCta/mapCta`, `c.about.locationTitle/locationBody` | address/phone stay in Settings |
| 5 | `cta` | Closing band | `l.about.finalTag/finalTitle`, `l.cta.courses/booking` | `required`, last |

### 5.3 Courses — `/courses`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.courses.heroKicker/heroPrimary/heroSecondary`, `c.courses.title/body`, `img.courses.hero` | photo currently `heroImages.lesson` |
| 2 | `levels` | Level cards from records | `l.courses.levelsTag`, `c.courses.levelTitle/levelBody` | cards are collection records, already editable; fallback `c.courses.levels` |
| 3 | `method` | Four-step method | `l.courses.methodTitle`, `c.courses.methodBody`, `c.courses.methods.0…3` | |
| 4 | `faq` | Accordion | `l.courses.faqTitle`, `c.courses.faq.0…6` | `l.courses.faqTag` unused today |
| 5 | `cta` | Closing band | `l.courses.finalTag/finalTitle`, `c.courses.body`, `l.cta.booking/whatsapp` | note: the CTA description reuses the hero lead (`c.courses.body`) — give it its own path during extraction |

### 5.4 Stories — `/stories` (alias `/student-stories`)

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.stories.heroKicker/heroPrimary/heroSecondary`, `s.stories.heroTitle/heroSubtitle`, `img.stories.hero` | title/lead currently bypass `l` |
| 2 | `catalog` | Dossier cards + empty state | `s.stories.discoverTitle/discoverSubtitle`, `s.stories.empty*`, `s.stories.modal*` | no filter pills (retired); records filtered to published |
| 3 | `community` | Instagram band | `l.stories.socialTag/socialCta`, `c.stories.socialTitle/socialBody`, `img.stories.social` | link comes from Settings |
| 4 | `cta` | Closing band | `l.stories.finalTag/finalTitle` | `required`, last |

### 5.5 Team — `/team`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.team.heroKicker/heroPrimary/heroSecondary`, `c.team.title/body`, `img.team.hero` | |
| 2 | `grid` | Members or honest fallback | `l.team.listTag/listTitle`, `c.team.supportTitle/noteBody`, `c.team.supports.0…2` | records override the fallback |
| 3 | `cta` | Closing band | `l.team.finalTag/finalTitle` | `required`, last |

### 5.6 Testimonials — `/testimonials`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.testimonials.heroKicker/heroPrimary/heroSecondary`, `c.testimonials.title/body`, `img.testimonials.hero` | |
| 2 | `reviews` | Rating grid or empty state | `l.testimonials.listTag/listTitle/ratingAria`, `c.testimonials.honestBody` | published records only |
| 3 | `video` | Portrait plates + dialog | `v.video.header.*`, `v.video.0…3.*` | same component-level honesty guard as home |
| 4 | `cta` | Closing band | `l.testimonials.finalTag/finalTitle` | `required`, last |

### 5.7 Blog — `/blog`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Shared page hero | `l.blog.heroKicker/heroPrimary/heroSecondary`, `p.blog.intro`, `img.blog.hero` | photo currently `heroImages.lesson` |
| 2 | `articles` | Toolbar, grid, empty state, pagination | `p.blog.*` (`searchPlaceholder`, `articlesTitle`, `noResults`, `resetSearch`, `previous`, `next`, `readMinutes`, `readArticle`) | posts are already CRUD |
| 3 | `newsletter` | Newsletter band | `l.blog.newsTag`, `p.blog.newsletter*`, `p.blog.consent/subscribe/emailLabel`, all error/success notes | visually its own block inside the articles container; promote to a section (markup-only move) |

### 5.8 Blog post — `/blog/:slug`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `article-hero` | Back link, category, date, title, excerpt, plate | post record + `p.blog.readMinutes` | architecture/back labels need paths |
| 2 | `article-body` | Intro, sections, share | post record + `p.blog.share/copied` | body is authored per post in the blog editor, not copy overrides |
| 3 | `related` | Related grid | `p.blog.related` | conditional today; section hidden when empty; `l.blogPost.relatedTag` is currently unused |

### 5.9 Contact — `/contact`

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `hero` | Dark banner | `q.contact.heroKicker/heroTitleLead/heroTitleEm/heroTitleTail/heroLead`, `img.contact.hero` | photo slot approved and wired (decorative, behind the overlay) |
| 2 | `info-cards` | Four cards | `q.contact.cards.*` (label + sublabel ×4), address/phone/email/hours from Settings + `q.contact.hours` | hours moved to copy; translated per locale |
| 3 | `form` | Form + side panel | `q.contact.formTitle/formIntro/form*` (labels, placeholders, errors, success), `q.contact.panelKicker/panelRows.*` | `ContactForm` reads `q.contact.*`, so the drawer shares the same overrides |
| 4 | `map` | Embed + badge | `q.contact.mapHint/mapLock/mapOpen`, `l.contact.mapCta` | embed URL from `general.mapsQuery` where possible |
| 5 | `faq` | Accordion | `p.contact.faqTitle`, `p.contact.faq.0…n` | `required`? no — hideable |

`ContactForm` itself should switch to `useLandingCopy` so drawer and page share overrides.

### 5.10 Not found — any unknown path

| # | Section id | Block | Source | Notes |
|---|---|---|---|---|
| 1 | `message` | 404 plate | `l.notFound.kicker`, `c.common.notFound`, `c.common.homeLink` | `required`, only section |

### 5.11 Chrome (not a page, always editable)

| Section id | Block | Source | Notes |
|---|---|---|---|
| `nav` | Desktop nav, language switcher, mobile drawer | `l.nav.*`, `c.common.*`, `l.nav.blog` | already registered; add drawer labels + close/menu arias. Link order and targets stay in code — labels only |
| `footer` | Footer, newsletter, social | `l.footer.*`, `p.blog.*`, `img.footer.plate` | already registered; row order stays in code, labels editable |
| `drawer` | Contact drawer copy | `p.contact.formTitle/formIntro` | already registered |

Chrome is edited under **Pages → Chrome** and applies on every route. It has no layout entry: nav, drawer, and footer are always present; only their copy is editable.

### 5.12 Image slots

Every photographic element the operator can replace, with its authored default and alt source. Rows marked *decorative* render `alt=""` and are not given an alt field.

| Page | Slot path | Authored default | Alt |
|---|---|---|---|
| Home | `hero.0…2.image` | slide photography | decorative |
| Home | `img.showcase.0…3` | Unsplash plates | `l.home.showcaseImg1Alt`, `showcaseImg2Alt`, `showcaseImg3Alt`, `showcaseImg4Alt` |
| Home | `img.journey.0…3`, `img.journey.main` | process plates | decorative |
| About | `img.about.hero` | `heroImages.students` | decorative |
| About | `img.about.story` | `classroomImages.group` | `c.common.groupAlt` |
| Courses | `img.courses.hero` | `heroImages.lesson` | decorative |
| Stories | `img.stories.hero` | `heroImages.classroom` | decorative |
| Stories | `img.stories.social` | `classroomImages.students` | `c.common.studentsAlt` |
| Team | `img.team.hero` | `heroImages.students` | decorative |
| Testimonials | `img.testimonials.hero` | `heroImages.students` | decorative |
| Blog | `img.blog.hero` | `heroImages.lesson` | decorative |
| Blog post | post record `image` | per post | post `imageAlt` / title |
| Contact | `img.contact.hero` | `heroImages.students` | decorative (approved design change) |
| Testimonials / Home | `img.video.0…3` | demo plate thumbnails | entry name, until real videos replace them |
| Chrome | `img.footer.plate` | footer plate | decorative |

All stock photography is placeholder work and must be replaced with the school's own images before launch. The console should say that once, in the media library notice — not on every field.

---

## 6. Hero contract

Every page hero exposes the same slots, mapped onto whatever markup that page uses:

| Slot | Path pattern | Kind |
|---|---|---|
| Kicker | `*.heroKicker` | text (60) |
| Title | `*.title` (or lead/em/tail where the design splits a highlight) | text (90) |
| Lead | `*.body` / `*.lead` | textarea (320) |
| Primary action | `*.heroPrimary` + target | text (40) + select |
| Secondary action | `*.heroSecondary` + target | text (40) + select |
| Photo | `img.<page>.hero` | image |

Shared page-hero photographs are decorative (`alt=""`), so no alt slot is exposed for them. Images that carry meaning — showcase plates, the About story plate, the Stories community plate, footer plate — keep or gain explicit alt fields.

Targets are a fixed route list, not free text: `/`, `/about`, `/courses`, `/stories`, `/team`, `/testimonials`, `/blog`, `/contact`. The existing `landingHeroRoutes` grows into `publicRoutes`.

Two exceptions, documented in the UI:

- **Contact** uses its own dark banner rather than `sw-page-hero`, but it now carries the same slots, including the approved `img.contact.hero` photo behind the overlay. Its split title is authored as lead / em / tail.
- **Home** keeps three slides; the other pages have one. The hero editor for Home shows slide tabs, interior pages show a single set.

Contact's split title (`Donnons vie à votre **Projet**`) becomes three fields so the highlight is editable without HTML: lead / em / tail. Same treatment for any other `<span className="…highlight">` found during extraction.

---

## 7. Registry work

### 7.1 Files

| File | Change |
|---|---|
| `src/data/pageRegistry.ts` | **new** — `PageId`, `PageDef`, `PageSectionDef`, `pageDefinitions`, `publicRoutes`, lookup helpers |
| `src/data/landingRegistry.ts` | keep as the compatibility layer: re-export Home + chrome from the new registry, or fold it in and delete. Recommendation: fold in, keep the exported names used by tests until the tests move |
| `src/lib/landingResolver.ts` | add roots `k.`, `s.`, `v.`, `q.`; add page image defaults; keep `useLandingCopy` / `useHeroSlides` |
| `src/data/landingImages.ts` | add page image defaults |
| `src/data/contactPage.ts` | **new** — trilingual copy for `/contact` |
| `src/data/videoTestimonials.ts` | restructure to per-locale chrome + a records list; see §16 |
| `src/lib/usePublicLocale.ts` | **new** — the `i18n.language.split('-')[0]` cast repeated in nine pages, in one place |

### 7.2 Registry entry shape, concretely

```ts
// src/data/pageRegistry.ts
export const pageDefinitions: PageDef[] = [
  {
    id: 'about',
    route: '/about',
    labelKey: 'about',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.about.heroKicker', 'tag', 60),
          text('c.about.title', 'title', 90),
          long('c.about.body', 'lead', 320),
          text('l.about.heroPrimary', 'cta', 40),
          text('l.about.heroSecondary', 'cta', 40),
          image('img.about.hero'),
        ],
      },
      // …
    ],
  },
  // …
]
```

### 7.3 Labels

The console does not need one admin string per field. It composes:

`<section label> · <field role> <group> <<edited>>`

That means the translation surface is:

- ~50 section labels (48 page sections + 3 chrome) as `adminCopy.pages.sections.<page>.<section>`;
- ~10 new roles (`lead`, `meta`, `placeholder`, `error`, `cardLabel`, `panelLabel`, `hours`, `navLabel`, `shareLabel`, `pageTitle`);
- the Pages screens themselves (~20 strings).

All added in FR / EN / AR, per the existing `adminCopy` pattern.

---

## 8. Public runtime

### 8.1 Resolver-first pages

Each public page becomes:

```tsx
export function AboutPage() {
  const locale = usePublicLocale()
  const layout = usePageLayout('about')
  const { l, c } = useLandingCopy(locale)
  const img = useLandingImages(locale)

  const sections: Record<string, ReactNode> = {
    hero:   <AboutHero l={l} c={c} img={img} />,
    story:  <AboutStory l={l} c={c} img={img} />,
    values: <AboutValues l={l} c={c} />,
    campus: <AboutCampus l={l} c={c} />,
    cta:    <AboutCta l={l} />,
  }

  return (
    <div className="sw-landing" ref={rootRef}>
      {layout.visible.map((id) => <Fragment key={id}>{sections[id]}</Fragment>)}
    </div>
  )
}
```

This is the invasive part: each section must become its own component so hooks are not called conditionally. The benefit is real — hero slider state, testimonial carousel state, and the video dialog currently sit at page scope and leak into sections that do not use them.

Constraints:

- Hooks live inside their section component, never in the page body.
- Section-local `useRef` for GSAP targets is fine; page beats still query by class across the whole page.
- Heading DOM ids (`about-hero-title`, `story-title`, …) stay fixed strings so `aria-labelledby` survives reordering.
- The section wrapper is a fragment, not a new `<section>`; existing markup keeps its element and classes.

### 8.2 Page beats

`pageBeats` selects by class, so reordering is safe. Two things to check per page when hiding/reordering:

1. `mountScrollWorld` on Home reads `.sw-hero`, `.pk-journey`, etc. Hiding one of those must not throw. Audit the mount guard during Phase 4 and make it null-safe.
2. `pageBeats.contact` currently targets `.sw-contact-method` / `.sw-contact-panel`, which do not exist on the current Contact page. Fix or delete the stale selectors as part of the Contact conversion.

### 8.3 Accessibility

- Reordering must change DOM order, not just `order:` on a flex container. CSS-only reordering leaves tab and screen-reader order wrong.
- A hidden section is not mounted; focusables inside it disappear with it (correct).
- The admin reorder control needs keyboard support: up/down buttons are the primary control, drag is optional sugar.
- Announce reorder and visibility changes with an `aria-live` region in the admin, not the public site.

---

## 9. Admin UX

### 9.1 Routes

| Route | Screen |
|---|---|
| `/admin/pages` | Page grid, the new default content entry |
| `/admin/pages/:pageId` | Section list + editor for one page (`pageId` is a `PageId`) |
| `/admin/pages/chrome` | Chrome copy only: nav, contact drawer, footer. No order or visibility — the chrome cannot be hidden |
| `/admin/landing` | `<Navigate to="/admin/pages/home" replace />` — old bookmarks keep working |

### 9.2 Pages list

One card per page + Chrome:

- page name and route;
- count of edited fields across FR/EN/AR;
- count of hidden sections;
- "Ouvrir la page" (public route, new tab);
- "Modifier".

Cards follow the existing `admin-*` sheet language. No new visual primitives.

### 9.3 Page detail

- Header: page name, route, language selector (FR/EN/AR), "Voir la page" (`?preview=1`), "Publier".
- Section list in current order. Each row:
  - drag handle + up/down buttons + index;
  - section label and one-line summary of what it contains;
  - edited-field count;
  - visibility switch (disabled with a reason for `required` sections);
  - "Modifier" expands the field editor inline;
  - "Réinitialiser la section" clears that section's overrides, with confirm.
- Field editor: the existing `AdminLandingPage` field rows, extracted into `components/admin/CopyField.tsx`, reused for text, textarea, select, image + media picker.
- Empty field = authored copy. A field showing the authored value is visually marked "Texte d'origine"; an overridden field shows "Modifié" and a reset button.
- Switching language never discards unsaved input: each field is committed on blur/explicit save, matching current behaviour.

### 9.4 Navigation

- `AdminLayout` nav item `/admin/landing` → `/admin/pages`, label `copy.pages.title`.
- Dashboard quick action "Contenu du site" points to `/admin/pages`.
- `AdminLandingPage` is retired after its field UI is extracted; its copy strings move to the Pages screens.

### 9.5 Guardrails shown in the UI

- A hidden section's row stays visible with a clear "Masquée" state.
- Required sections show a lock and a tooltip explaining why.
- Hiding the last visible section is impossible: every page keeps a required hero, so the page can always render its opening.
- Reset is per field and per section, never "delete all content".

### 9.6 Record-driven sections

Six sections render published records rather than copy. Their rows carry a "Gérer les fiches" link to the existing collection screen, so the operator is never told to edit a card in the wrong place:

| Page · section | Collection |
|---|---|
| Courses · `levels` | Courses |
| Stories · `catalog` | Stories |
| Team · `grid` | Team |
| Testimonials · `reviews` | Testimonials |
| Blog · `articles`, Blog post · `related` | Blog |
| Video bands (if promoted to a collection) | Videos |

Copy fields in those sections control the band's framing (tag, title, description, empty state); the cards themselves stay in the collection. The console says so explicitly on the section row.

### 9.7 Page metadata

Per-route SEO title, description, and keywords already live in **Settings → SEO** (`seoRoutes` in `AdminSettingsPage`). The Pages screen does not duplicate them: each page header links to the matching SEO row. This plan adds no new metadata surface, but it should make the connection visible so the operator does not look for a page title in two places.

### 9.8 Preview

- "Voir la page" opens the public route with `?preview=1`. That flag skips the remote content fetch, so the tab renders the browser's working copy — the same copy the console is editing.
- Preview is not a separate renderer. It is the real page with the real styles, motion, and language, which is the only way to catch RTL and GSAP problems.
- Publishing remains the only way to change what other visitors see (§10.4 fixes the current clobber bug that makes this unreliable).
- The flag cannot leak drafts: it only renders whatever is already in that browser's own storage, and a visitor's storage holds published content at most.

---

## 10. Persistence, validation, publishing

### 10.1 Copy

Unchanged. `oh-landing-content` v1 already stores arbitrary dotted paths as trimmed non-empty strings, so new namespaces need no migration. `setField('')` deletes the key; the resolver falls back to source.

One improvement, not a migration: the admin can show a warning when a stored path no longer exists in the registry (renamed field), instead of silently keeping dead data. Do not auto-delete it.

### 10.2 Layout — new store

New store rather than a v2 of the copy store, for three reasons:

- the copy store's contract ("sparse string map") stays untouched;
- layout is per page, not per locale, so it has a different shape;
- the server can validate it independently as a new document.

```ts
// src/store/pageLayout.ts
usePageLayoutStore = persist({
  layouts: PageLayouts,        // sparse: only pages the operator actually changed
  setOrder(pageId, order),
  move(pageId, id, delta),
  toggleHidden(pageId, id),
  resetSection(pageId, id),    // removes that page entry if it becomes empty
  resetPage(pageId),
  applyRemote(layouts),
}, { name: 'oh-page-layout', version: 1, migrate: sanitizeLayouts })
```

`layouts` stays sparse. The store never materializes a default entry, so `defaultHidden` and future authored order changes keep working. `sanitizeLayouts` validates only the pages that are present (known ids, no duplicates, required/pinned constraints) and drops broken entries rather than inventing new ones.

The renderer reads a resolved view from `src/lib/pageLayout.ts`:

```ts
resolvePageLayout(pageId): { id: string; visible: boolean }[]
// authored order
// → apply stored order (unknown dropped, missing appended)
// → union stored hidden with authored defaultHidden ONLY while no entry exists
// → required sections forced visible
```

### 10.3 Server

Add one document, not a v2 of `landing`:

```ts
// server/documents.ts
const sectionId = z.string().min(1).max(80)
const pageLayout = z.strictObject({
  order: z.array(sectionId).max(40),
  hidden: z.array(sectionId).max(40),
})
export const pageLayoutsSchema = z.record(
  z.enum(['home','about','courses','stories','team','testimonials','blog','blogPost','contact','notFound','chrome']),
  pageLayout,
)

export const documents = {
  // …
  pages: pageLayoutsSchema,
}
```

- `projectPublic` adds `pages: docs.pages ?? null`.
- `/api/content` returns it alongside `landing`.
- `localDocuments()` adds `{ key: 'pages', body: layouts }`.
- `loadPublicContent()` applies `data.pages` if present.
- The server keeps its own id enum. A test asserts parity with `pageDefinitions` (same pattern as the existing independent validation philosophy).
- Layout size caps keep the document small; section ids are enumerated, so a malicious client cannot inject markup.

### 10.4 Working copy vs published copy (fixed in Phase 5)

`SiteLayout` calls `loadPublicContentOnce()` on mount. The console and the public site share `localStorage`, so without a guard a public page load in the operator's browser can overwrite the unpublished working copy with the last published document. Locally this is hidden because the API answers 503 when no database is configured; with a database it is real.

The implemented fix:

- each of the five published stores tracks a persisted `dirty` flag (set on any edit, cleared by `applyRemote`, pulled, or a fully successful publish);
- `loadPublicContent()` skips any namespace whose store is dirty and re-checks at apply time, so an edit made mid-fetch wins;
- `?preview=1` skips remote application entirely, checked inside the cached loader; the console's "Voir la page" uses it;
- `publishLocal()` clears dirty only after every namespace succeeds; a 401/409/422 leaves the working copy intact;
- `tests/contentClient.test.ts` covers dirty loads, the preview cache, the mid-flight race, publish/pull flags and publish→render.

### 10.5 Publish semantics

- Copy and layout publish in the same `publishLocal()` pass, with the existing per-document revision guard.
- A conflict on either document is reported as `conflict`; the operator can pull and re-apply.
- Public projection includes both only after a successful PUT.

---

## 11. Migration and compatibility

| Data | Action |
|---|---|
| `oh-landing-content` v1 | No migration. New paths simply start being written. |
| Legacy `heroOverrides` in `oh-admin-content` | Existing inheritance stays. |
| `oh-admin-content` v5 | Untouched. |
| `oh-site-settings` v4 | Untouched. |
| Server `landing` document | Untouched; `{ fr, en, ar }` remains valid. |
| Server `pages` document | New; absent means authored order/all visible. |
| `/admin/landing` URL | Redirect. |
| Tests asserting homepage registry paths | Retarget to `pageDefinitions`; keep the "every path exists in all three locales" assertion, now across all pages. |

Rollback is safe: removing the `pages` document restores authored order; clearing copy overrides restores authored text.

---

## 12. Motion, RTL, and locale constraints

- **GSAP:** page beats are class-based, so order is free. The scroll-world mount on Home must tolerate a missing `.sw-hero`/`.pk-journey` (guard added in Phase 4). Section components own their own entrance tweens where they already do; page-level beats stay page-level.
- **Reduced motion:** unchanged; new components must keep using the existing helpers, never raw infinite loops.
- **RTL:** every new copy field is symmetric. The admin must preview RTL correctly when AR is selected. No directional icons are added by this plan.
- **Locales:** all copy is authored in three languages. An override applies to the language being edited; untranslated fields fall back per-locale, not cross-locale.
- **Long text:** `max` values mirror the server caps; the editor shows a counter near the cap. RTL strings can expand — the existing layouts already wrap; new fields reuse existing classes only.

---

## 13. Phases

Each phase is independently shippable and leaves typecheck, tests, and build green.

### Phase 0 — Registry foundation (no UI change)

**Files:** `src/data/pageRegistry.ts`, `src/data/landingRegistry.ts`, `src/lib/landingResolver.ts`, `src/data/landingImages.ts`, `tests/landingContent.test.ts`.

**Work:**
- Introduce `PageId`, `PageDef`, `PageSectionDef`; move Home + chrome in; add every interior page with its hero and body sections.
- Add resolver roots `k.`, `s.`, `v.`, `q.`; add page image defaults.
- Keep `landingSections` as a derived export so the existing editor keeps compiling.
- Extend the registry test to every page.

**Acceptance:**
- `npx tsc -b` clean.
- Registry test proves every path resolves in FR/EN/AR.
- No visual diff on any public page (pages still read authored modules).

### Phase 1 — Hero conversion for all pages

**Files:** `AboutPage`, `CoursesPage`, `StoriesPage`, `TeamPage`, `TestimonialsPage`, `BlogPage`, `BlogPostPage`, `ContactPage`, `NotFoundPage`.

**Work:** switch each page to `useLandingCopy` / `useLandingImages`; expose the hero contract from §6 on the six shared heroes, the blog-post hero, the contact banner (copy-only), and the 404 message; register the hero photo slots.

**Acceptance:**
- Editing a hero field and clearing it round-trips on every page.
- Clearing a hero photo restores the authored image.
- No layout shift, no console errors, FR/EN/AR + RTL verified.
- `impeccable detect` clean on touched files.

### Phase 2 — Interior body copy conversion

**Files:** the eight interior page components, `ContactForm.tsx`, and the shared chrome.

**Work:**
- Replace `getContent` / `getPhase4Content` with the hook.
- Register existing trilingual fields (About story/values/campus/CTA, Courses method/FAQ/CTA, Stories community/CTA, Team grid/CTA, Testimonials reviews/CTA, Blog toolbar/newsletter, BlogPost labels, Contact FAQ, NotFound).
- Extract each section into its own component inside the page file (required for Phase 4).

**Acceptance:**
- Every registered interior field edits and reverts.
- Sections remain pixel-identical when no override exists.
- Collection-record precedence is unchanged (records still win over fallback copy).
- Keyboard focus order unchanged.

### Phase 3 — Copy extraction and registration

**Files:** `src/data/contactPage.ts` (new), `src/data/videoTestimonials.ts`, `src/data/studentStories.ts`, `src/data/landingCourseDetails.ts`, page components.

**Work:**
- Move Contact's inline ternaries into `contactPage.ts`; split the highlight title into lead/em/tail.
- Register `k.courseInfo.*` and `k.schedules.*` (prospectus + cohort bands).
- Register `s.stories.*` (hero title/lead, catalog labels, honest empty state, modal labels).
- Register `v.video.*` chrome and the four video entries.
- Add hours, map hint/lock, and aria strings to the registry.

**Acceptance:**
- No user-visible English appears in FR/AR except proper nouns.
- The blog/prospectus/schedules/video bands edit and revert.
- Registry test covers every new path in three locales.
- Zero hard-coded `locale === 'ar'` ternaries left in page JSX (grep proof in the phase report).

### Phase 4 — Composition layer (copy still authored order)

**Status: implemented.** The store keeps one sparse entry per edited page, `{ order, hidden }`. The resolver puts pinned ends back where the registry says, appends ids a stored order forgot, drops unknown ids, and forces required sections visible. `defaultHidden` still decides visibility for any future page marked that way while it has no entry; today no section uses it — the video bands rely on their component-level clip guard instead.

**Files:** `src/store/pageLayout.ts` (new), `src/lib/pageLayout.ts` (new, pure resolver), `src/components/layout/PageSections.tsx` (new), page components, `src/lib/pageBeats.ts`, `tests/pageLayout.test.ts` (new).

**Implementation notes:**
- Short pages pass a `sections` map to `PageSections`; `HomePage` wraps its 15 bands in `<PageSection id>` markers so the authored JSX stays in place. Markers emit no DOM, so classes, heading ids, refs and scroll-world anchors are unchanged.
- The home registry now lists `hero` before `metrics` (matching current DOM) and every hero carries `pin: 'first'`; closing CTAs keep `pin: 'last'`.
- `mountScrollWorld` did not need hardening: it queries through the same page root, and all anchors remain in the DOM. The stale `pageBeats.contact` selectors were replaced with the `geo-*` classes the page actually renders, and the shared opening beat guards the absent `.sw-page-hero`.
- The blog newsletter is now its own band, with the section supplying the spacing that the old in-container margin supplied.
- The home/testimonial video modal stays outside composition (a fixed overlay), extracted with its band in the source but never moved by the operator.

**Acceptance:**
- Hiding each section in turn renders no errors and no blank bands; layout collapses naturally.
- Reordering every page does not break `aria-labelledby`, tab order, or GSAP.
- Authored order and all-visible is the default with an empty store (the resolver would still honour `defaultHidden` if a future section used it).
- Store tests cover: unknown id dropped, missing id appended, required id cannot be hidden, pinned id cannot move.

### Phase 5 — Server and publish

**Files:** `server/documents.ts`, `server/api.ts`, `src/lib/contentClient.ts`, `src/store/pageLayout.ts`, `src/store/landingContent.ts`, `src/store/adminContent.ts`, `src/store/siteSettings.ts`, `tests/serverApi.test.ts`, `tests/pageRegistry.test.ts` (new), `tests/storePersistence.test.ts`.

**Work:**
- Add the `pages` document + schema + public projection.
- Add it to `localDocuments`, `applyRemote`, and `loadPublicContent`.
- Add the `dirty` guard and `?preview=1` behaviour from §10.4.
- Add the registry/server parity test.

**Acceptance:**
- Publish → reload as an anonymous visitor shows the new order and hidden sections.
- Declining the publish leaves the live site unchanged and the working copy intact.
- Malformed layout documents are rejected 422.
- Revision conflict on `pages` is reported, not silently overwritten.
- `npm test` covers the round trip.

### Phase 6 — Console screens

**Files:** `src/pages/admin/AdminPagesPage.tsx` (new), | `src/pages/admin/AdminPageSections.tsx` (new), `src/components/admin/CopyField.tsx` (new, extracted), `AdminLayout.tsx`, `App.tsx`, `AdminLandingPage.tsx` (retire), `adminCopy.ts`, `AdminDashboardPage.tsx`.

**Work:**
- Build `/admin/pages` and `/admin/pages/:pageId`.
- Extract the field editor; keep media picker behaviour.
- Redirect `/admin/landing`; rename nav; update dashboard.
- Add trilingual labels for pages, sections, roles, and states.

**Acceptance:**
- An operator can go from dashboard to any page, edit a hero and a body field, hide a section, reorder two sections, reset a section, preview, and publish without touching source.
- Keyboard-only reorder works; `aria-live` announces changes.
- Language switch preserves unsaved edits and RTL rendering.
- Empty states, error states, and confirm dialogs are translated in FR/EN/AR.
- `impeccable detect` clean; `DESIGN.admin.md` updated.

### Phase 7 — QA, docs, cleanup

**Work:**
- Full browser pass: every route × 3 locales × desktop/mobile, plus one hidden section and one reordered section.
- Update `DESIGN.md` (nothing changes visually; document the section model), `DESIGN.admin.md` (Pages screens), `PRD.md` (admin capability).
- Remove dead exports (`landingSections` if folded), stale labels, and unused `filterLabels`.
- Final `npx tsc -b`, `npm test`, `npm run build`.

**Acceptance:** all three gates green; no new console errors beyond the known `/api/content` 500 in local dev.

---

## 14. Test plan

| Layer | Test |
|---|---|
| Registry | Every path resolves in FR/EN/AR; no duplicate paths; each section has a label; `required` sections have a pin |
| Resolver | New roots read authored defaults and overrides; unusable image links fall back |
| Layout store | Sanitizer invariants (§4); reset page/section; persist + rehydrate |
| Server | Schema accepts canonical docs, rejects unknown page ids and oversized lists; projection includes `pages` |
| Round trip | Publish → `loadPublicContent` → rendered order matches |
| Working copy | A simulated public load does not replace a dirty store; `?preview=1` skips remote application |
| Page render | Each page renders authored order with an empty store; hidden section unmounts; reordered section moves in DOM |
| A11y | Tab order follows DOM after reorder; `aria-labelledby` intact; admin live region announces move/hide |
| Visual | No pixel diff with zero overrides on every page |

---

## 15. Risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| Section extraction changes DOM | GSAP targets and CSS child selectors assume structure | Keep each section's root element and classes; only wrap in a fragment; visual diff per page |
| Shared state across sections | Hero/testimonial/video state currently lives at page scope | Move state into the owning section in the same commit; verify no cross-section reads |
| Hook order | Conditional rendering of inline JSX would violate hook rules | Sections must be components, never inline render functions |
| Scroll-world fragility | Home mount expects fixed anchors | Null-safe mount, tested with each home section hidden |
| RTL regressions | New copy can be longer in AR | Preview in AR during Phase 6 acceptance |
| Registry drift | A path renamed in source silently stops working | Registry test is the guard; console warns on stored-but-unknown paths |
| Server/client divergence | Two id lists | Parity test, plus 422 on unknown ids |
| Publish partial failure | Copy saved, layout rejected (or vice versa) | Report per-namespace outcome; conflict surfaced; no silent success |
| Remote clobbers the working copy | Public layout applies published content on every mount in the same browser | `dirty` guard + `?preview=1`, fixed in Phase 5, tested |
| Admin overload | 300+ fields across 10 pages | Role-based labels, page-first navigation, collapsed sections, edited-count filters |
| Translation debt | New admin strings in 3 languages | Labels only, no per-field strings; batched in Phase 6 with a review pass |

---

## 16. Decisions needed before implementation

All five are resolved:

1. **Video testimonial placeholders — resolved.** The school has real testimonial videos; the current entries are temporary demos. The four entries stay replaceable slot by slot, and the band's component renders no card and no band until an entry has a real `youtubeId`. The operator can hide the band explicitly from the Pages screen, but no layout flag suppresses it by default.
2. **Video entries: fixed slots or a collection? — resolved for now.** Four fixed slots (`name`, `level`, `youtubeId`, thumbnail `img.video.0…3`). A dedicated `videos` collection is an optional follow-up if the school wants more than four.
3. **Contact hero photograph — approved and built.** `img.contact.hero` renders behind `.geo-hero__overlay` as a decorative, grayscale image at 0.42 opacity.
4. **Contact page visual system — unchanged.** It keeps its `geo-*` banner and cards; unifying it with `sw-page-hero` would be a separate design task.
5. **Ordering freedom — resolved.** Composition (reorder + hide) is in scope. Only heroes (first) and closing CTAs (last) are pinned; everything between them moves freely.

---

## 17. Inert or misleading admin features found during the audit

These are pre-existing and should be fixed or clearly labelled, separately from this plan:

| Feature | Reality | Recommendation |
|---|---|---|
| Preview clobber | A public page load applies published content over the local working copy (masked in dev by the `/api/content` 500). | Fix in Phase 5 via the `dirty` guard + `?preview=1` (§10.4). |
| Settings → Theme | Writes `--color-primary`, `--color-accent`, `--radius-*`; the public design system uses `--ax-*` / `--sw-*`, so the public site is unaffected. Only the admin chrome follows `--color-primary`. | Relabel as "console theme", or wire token aliases in Phase 7. Do not imply public theming. |
| Settings → Languages | `enabledLocales` gates the initial i18n choice only; the public switcher hard-codes FR/EN/AR. | Either drive the switcher from settings or state that all three are always published. |
| `pageBeats.contact` | Targets `.sw-contact-method` / `.sw-contact-panel`, which the current page never renders. | Fix during Phase 2/4. |
| `l.courses.faqTag`, `stories.headerKicker`, `heroPillars`, `filterLabels`, `l.testimonials.video*`, `l.blogPost.relatedTag` | Authored but unused (the video band reads `videoTestimonialsHeader`; the related grid shows the post category, not the tag). | Keep (harmless) or remove in Phase 7; do not register dead paths. |
| Home "facts" vs "metrics" | Two stat bands with different content, both editable. | Keep both; label them distinctly in the console ("Repères animés" vs "Chiffres clés"). |

---

## 18. Non-goals

- Arbitrary page/section creation, duplicating a section, custom HTML, or a block builder.
- Hiding an entire route or removing its nav entry; sections are hideable, pages are not.
- Per-section scheduling, A/B testing, or live analytics.
- Multi-user roles, approvals, or per-page permissions.
- Editing blog post bodies through copy overrides (they stay in the blog editor).
- Changing the public design system, dark mode, or the Stories filter pills (retired).
- Translating proper nouns, addresses, or phone numbers; those stay in Settings.
- Automatic translation; each locale is authored by the operator.
- Embedded live preview inside the console; preview opens the real route.

---

## 19. Size estimate (rough)

| Phase | New/changed files | Risk |
|---|---|---|
| 0 | 5 | low |
| 1 | 10 | medium |
| 2 | 12 | medium-high (section extraction) |
| 3 | 8 | medium |
| 4 | 12 | high (DOM/GSAP) |
| 5 | 10 | medium |
| 6 | 9 | medium |
| 7 | docs | low |

The expensive phase is 4 because it converts literal page JSX into composed sections. Phases 0–3 deliver all copy control without any composition risk; if composition is deferred, the site still gains full editorial control of every section.
