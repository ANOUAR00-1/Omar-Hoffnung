# Audit — issues found and how they were resolved

Scope: the whole vitrine (public pages, admin panel, stores, styles, build,
docs). Method: a no-changes review first, then fixes, then verification in a
real browser and by running the project's own checks. Nothing was committed or
pushed.

Legend: **P0** trust/fabrication, **P1** functional or accessibility,
**P2** quality, documentation, polish.

## P0 — fabricated or unverifiable content

| # | Issue | Resolution |
|---|---|---|
| 1 | Team page presented named teachers that the school never confirmed. | Removed. `/team` now explains how to meet the team and how to reach the center; named people appear only when the school publishes them in the admin panel. |
| 2 | `/stories` showed invented learner journeys. | Removed. The page states the learning goals honestly; learner stories render only when published. |
| 3 | Testimonials from invented people ("Mohammed A.", "Sara B.", …). | Never published. The public pages render **only** admin-published testimonials, otherwise an honest empty state that points to a real conversation with the school. The example records still exist so the admin editor is never blank, but they ship as `draft`, and the persistence sanitizer demotes any stored `demo-*` record that an older version had published. |
| 4 | Statistics the school never measured ("98 % de réussite", "+500 visas"). | Removed. The home facts strip now shows only verifiable facts: A1 → B2 pathways, Agadir / Cité Salam, CEFR reference, and the languages this site exists in. |
| 5 | Certification claims (Goethe-style exam promises). | Removed everywhere. Exam preparation is described only as a course topic the center can discuss with the learner. |
| 6 | Placeholder contact details and invented opening hours. | No email is shown anywhere: the site is WhatsApp + phone only (see **Launch hardening** below) and the `messages`/`subscribers` surfaces are gone. The legacy optional `contactEmail` field remains in the settings schema only so stored documents still validate; it is never rendered. Hours read "contact the center for current hours" — the real phone, address, and Instagram link come from the school's own data. |

## P1 — functional, i18n and accessibility

| # | Issue | Resolution |
|---|---|---|
| 7 | Admin "Content" editor wrote hero overrides that no public page read. | `HomePage` now consumes `heroOverrides[locale]` for the first slide. Verified live: an override written into the store rendered on the homepage. |
| 8 | Several public pages were French-only or mixed languages. | Every public page is trilingual (fr/en/ar). UI chrome lives in `landingCopy.ts` + `content.ts` + `phase4.ts`; a re-swept search for hardcoded strings found and fixed the attachment hint, the submit/"sending" labels, and the UI-kit aria labels. |
| 9 | Arabic never switched the document to RTL, and `<html lang>`, the title, and the social meta tags stayed on the first language. | Root cause: `SiteLayout` read the module-level i18n instance without subscribing, so its effect never re-ran. It now subscribes via `useTranslation`; verified `lang=ar`, `dir=rtl`, Arabic title/meta/`og:locale`, and computed RTL direction on nav, hero, and footer. |
| 10 | `prefers-reduced-motion` was ignored by autoplay, zoom, marquee, and reveal animations. | Autoplay/zoom/parallax are gated in React by `usePrefersReducedMotion`, and `swiss-brutalist.css` disables the CSS animations under the media query. Verified with emulated reduced motion: the hero stays on one slide and the slide background reports `animation-name: none`. |
| 11 | Hero tabs, admin settings tabs, and the UI-kit tabs had incomplete ARIA. | Hero uses a real `tablist`/`tab`/`tabpanel` with `aria-controls`/`aria-labelledby`. The admin settings switcher is a `role="group"` of buttons with `aria-pressed` — which is also what its CSS already keyed on — instead of a half-wired tablist. The kit's `Tab`/`TabPanel` now generate linked ids. |
| 12 | Mobile drawer had no dialog semantics, no Escape handling, and no focus management. | The drawer is an `aria-modal` dialog: focus moves inside on open, Escape closes it, focus returns to the toggle, and body scroll is locked while open. Verified at mobile width. |
| 13 | Hardcoded French aria labels in shared components. | All labels are translated (`common.close`, `common.pagination`, `nav.langsAria`, the kit's `TagInput` now takes its labels as props). |
| 14 | A partial or hand-edited localStorage payload white-screened the public site (`Cannot read properties of undefined`). | `adminContent`, `siteSettings`, and `mediaLibrary` now re-run their sanitizers from `merge`, so any stored payload is normalized on every hydration, while an absent payload keeps the seeded defaults. Covered by `tests/storePersistence.test.ts` (a fix of mine initially broke the fresh-install path by sanitizing "nothing" — the test now pins both cases). The `submissions` store has since been retired with the forms. |
| 15 | `npm test` failed because vitest collected test files inside agent-skill folders (`.agents/`, `.aider-desk/`). | `vite.config.ts` restricts the suite to `tests/` and `src/`. |
| 16 | The admin panel showed a stale "planned for phase 6" notice, and newsletter subscribers were collected but invisible. | The settings screen now states plainly that settings live in this browser and are not sent to a server. The newsletter and the messages/subscribers screens were later removed entirely in the WhatsApp + phone only launch hardening; the API refuses the retired `messages` and `subscribers` namespaces. |
| 17 | The catch-all 404 rendered outside the layout, so it had no nav/footer and kept the generic static title. | The catch-all route moved inside the public layout; the 404 now shows the nav and footer and sets "Cette page est introuvable. | Omars Hoffnung". |
| 18 | Form fields missed `id`/`name`/`autocomplete`, and the attachment input had no associated label. | Added, and the remaining inputs (admin login, admin editors, blog search) carry translated accessible names. The contact form, newsletter, and attachments were later removed in the WhatsApp + phone only hardening; Chrome's Issues panel is clean on `/blog` and `/contact`. |
| 19 | In Arabic the hero counter read "03 / 01" (bidi reordering of `01 / 03`). | The counter and the slide tag are isolated with `dir="ltr"`; verified visually in Arabic. |

## P2 — quality, build and documentation

| # | Issue | Resolution |
|---|---|---|
| 20 | Two parallel trees: `frontend/` duplicated (and drifted from) the root app. | `frontend/` contents were promoted as canonical and the stale copy deleted, imports updated; the layout order in `main.tsx` is now documented in one comment. |
| 21 | Dead CSS and components: `school-landing.css`, `didone-editorial.css`, `hero-carousel.css`, `public-pages.css`, `blog-contact.css`, `phase7.css`, `HomeHeroCarousel`, `PublicSections`, `BlogPostCard`, `Reveal`, `useScrollChoreography`, `lib/images.ts`, `SectionHeading.module.css`. | Deleted. The one live rule from `public-pages.css` (`.article-intro`) was ported into the design system as `.sw-article-intro`. |
| 22 | Four competing style sources and fonts that were never loaded (`Satoshi`, `Clash Display`, a Fontshare `@import`). | One public design system (`swiss-brutalist.css`); the `pk-*` tokens now alias the `sw-*` tokens, so colour has a single source; fonts are the six families actually loaded from Google Fonts; the dead `--font-display` token pointing at an unloaded family was removed. |
| 23 | `PRD.md` described a different product entirely (agency portfolio, pricing tiers, REST API, violet tokens). | Rewritten as a real PRD for this site: goals, non-goals, routes, content sources, honesty policy, localization, accessibility, SEO limits, verification. |
| 24 | `DEPLOYMENT.md` predated the tree change and the local-only data model. | Updated (see the file): canonical tree, data ownership, demo admin gate, sitemap rules, SPA limits. |
| 25 | The build-time sitemap carried a hand-written blog-slug list that could silently drift from the seeded posts. | `tests/seoAssets.test.ts` fails if the sitemap route list drifts from the app's routes or from the seeded blog posts, and checks the script still rejects placeholder origins. |
| 26 | `index.html` had mixed encoding, unneeded font weights, and inaccurate social metadata. | Rewritten: UTF-8, `theme-color`, only the weights actually used, honest `og`/`twitter` tags, and a `<noscript>` block with the real address and phone. |

## Admin redesign — Oura world (user-directed)

The admin panel (`/admin/*`) was rebuilt on the Oura design language (fetched via
`npx getdesign@latest add oura`): a fixed warm-light workspace with scoped tokens,
thin Fraunces titles, one action blue per view, and record states drawn from earth
ramps. The public site now shares that palette and typography while keeping its
own editorial component system. Full admin spec: `DESIGN.admin.md`.

The redesign also surfaced and fixed these defects:

| # | Issue | Resolution |
|---|---|---|
| 27 | Every admin modal rendered pinned to the top-left corner of the window, and the intended entrance animation never ran. | Tailwind v4's preflight `* { margin: 0 }` overrode the UA `margin: auto` that centers `<dialog>`. `.ui-dialog` now declares its own width and `margin: auto`, and the dead `dialog[open].ui-modal` selector (never matched — `ui-modal` sits on the inner section) was corrected to `dialog[open] .ui-modal`. Verified: centered sheet, ink-band backdrop, Escape close. |
| 28 | Form error/success/checkbox classes (`field-error`, `form-success`, `checkbox-label`) were applied in markup but styled nowhere, so validation and success messages rendered as raw body text. | Defined in `admin.css`: error ink `#b93215` (AA on white), forest success ink, checkbox label row. |
| 29 | The login page printed the demo-access sentence twice (notice paragraph + disclosure summary). | The disclosure summary now reads "Demo sign-in details" via a new `demoCredentials` string (fr/en/ar); the honesty notice keeps the warning. |
| 30 | The rich-text editor toolbar was hardcoded French in every locale. | `RichTextEditor` accepts a `labels` prop; the admin passes translated labels from `adminCopy.editor` (fr/en/ar). |

## Public redesign — shared Oura world

The full public site now uses the admin's warm-paper Oura palette, Fraunces / Inter
pairing, Arabic Noto fallbacks, one action blue, and earth-tone bands. The former
Perk visual system and public dark-mode wiring are retired. `swiss-brutalist.css`
remains the single public stylesheet, with `--sw-*` token names preserved for
existing inline styles. Public bordered sheets and fan cards use hairlines
without layered shadows; muted text, footer labels, and the mobile hero wash were
tuned for legibility. Section labels were repositioned beside or below headings,
and public caret, selection, and scrollbar surfaces now match the same paper
system.

The finish review used the documented inline fallback after the reviewer spawn
was rate-limited. It found and drove fixes for contrast, mobile hero legibility,
card material, browser surfaces, and repetitive kicker placement. The existing
honest testimonial empty state, trilingual copy, RTL behavior, drawer keyboard
handling, and reduced-motion behavior were retained.

Verification on 2026-10-15:

- Desktop and 390px mobile QA across home, About, Courses, Stories, Team,
  Testimonials, Blog, blog post, Contact, and 404: no horizontal overflow or
  heading/tag overlap.
- Arabic home/course QA: `lang=ar`, `dir=rtl`, no horizontal overflow, and the
  hero layout mirrors with Arabic Noto fonts; drawer Escape closes and returns
  focus to its toggle.
- Reduced-motion emulation reports no hero slide animation.
- `npm run build` passes (TypeScript + Vite + SEO generation); sitemap output is
  intentionally omitted because `SITE_URL` is not configured.
- `npm test` passes: 5 files, 21 tests. Impeccable detector reports no findings;
  its reasoned ignores document the approved Fraunces/Inter pairing and the
  existing component-specific sizes listed in `DESIGN.md`.
- Root `DESIGN.md`, `.impeccable/design.json`, and this audit now describe the
  finished public system. Nothing was committed or pushed.

## FAQ accordion, About introduction, Method band, and Quote deck (user-directed)

Four user-directed additions build on the shared Oura world; all reuse the
site's own copy and invent nothing.

- **FAQ accordion.** The uiarc accordion registry was ported into
  `src/components/ui/SwissAccordion.tsx` on Radix (single-open, collapsible):
  the answer height springs without overshoot and retargets mid-flight, content
  settles in from a 6px offset out of a 2px blur, and the chevron rotates on a
  snappy spring; reduced motion applies the same end states in one step. It
  replaced the homepage `<details>` list and the courses page's hand-rolled
  accordion; the existing `copy.courses.faq` questions and answers serve both
  in fr/en/ar. New: `@radix-ui/react-accordion` and `src/lib/motionTokens.ts`;
  the component ships as its own chunk (≈10 kB gzip). A later reference pass
  rebuilt the band: the eyebrow/tag and the standing contact CTA were retired
  in favour of a bar-led heading over one full-width list on the shared 720px
  measure, and the chevrons now carry the action blue (blue-strong on
  hover/open).
- **About introduction.** The homepage regained its About section between the
  facts strip and the approach band: a centred "À propos" kicker between two
  rules, the school's own statement and lead, and a mission card framed by a
  1px action-blue hairline with 3px corner brackets straddling all four
  corners. Copy is the existing `about` / `home.about` strings; Arabic drops
  the kicker tracking via the shared RTL list; the section is static. The
  "no eyebrow above a heading" guidance now names this centred introduction as
  its one exception.
- **Method band (reference-led).** The homepage's "how it works" band and the
  courses page's method band were rebuilt to the supplied reference: a 3px
  action-blue bar holds a two-tone Fraunces title — `SwissAccentTitle` accents
  the final word, punctuation stays ink, single-word titles stay plain — with
  the school's process description beneath, then the real steps as a numbered
  `<ol>`: blue-strong tabular figures in a lead column, serif titles over quiet
  descriptions capped near 56ch, and warm hairlines closing under the text
  column after every step. The band moved from espresso to warm paper; the
  section eyebrows were retired rather than replaced and their strings stay in
  the data files.
- **Quote deck (reference-led).** The testimonial band now renders published
  learner quotes as a hand-of-cards coverflow: every card cycles one of six
  soft deck tints (butter, peach, orange, sage, sky, blush); the active card
  keeps its tint and trades its hairline for a soft shadow while neighbours
  tilt 7.5° per step around a 1000px pivot, dip only a few pixels down a
  nearly flat band, and fade with distance. Quotes wear curly quotation marks
  in every language. Arrows wrap both directions, side cards are clickable,
  and Arabic mirrors the fan, button order, and chevron glyphs. The deck
  appears only when the school has published records — with none, the honest
  "coming soon" state stays, now under the reference's centred title and
  without its old eyebrow.

Verification (2026-10-17):

- `npm run typecheck`, `npm test` (5 files / 21 tests), and `npm run build`
  pass; the build's SEO step still omits the sitemap without `SITE_URL`.
- `impeccable detect` reports no findings.
- FAQ browser QA (emulated 390/640/1440): single-open behaviour, keyboard
  ArrowDown/Space open, closed panels leave the accessibility tree, and a
  panel toggled mid-flight retargets without jumping.
- About browser QA (1280px desktop and ~500px, below the 640px breakpoint):
  the composition stays centred with no horizontal overflow, the brackets sit
  on the frame's corners at both widths, and the console stays clean.
- Method band browser QA (1280px, ~502px below the 640px breakpoint, and the
  courses page): paper background, bar-led heading with the accent word, the
  numbered steps with separators running under the text column only and a
  closing rule after the last step; no horizontal overflow.
- FAQ band browser QA (wide desktop and ~494px, below the 640px breakpoint):
  the bar-led heading and the list
  share the same 720px column, chevrons are action blue (blue-strong on
  hover/open), the first row opens by default, and there is no horizontal
  overflow.
- Quote deck browser QA used temporary published records injected into the
  browser store only — never in the repo, removed afterwards: six-card deck,
  wrap on both arrows, side-card click activation, the active card keeping
  its tinted background under a soft shadow, the flatter fan across six
  tints, and quote marks in all three languages. With the records removed the
  section shows the honest empty state (no deck, no subtitle) and the console
  stays clean.
- Arabic QA: `lang=ar` / `dir=rtl`, kicker untracked between the rules, card
  mirrored and centred. English and French copy of both sections checked in
  the browser and against `content.ts` / `landingCopy.ts`. The method band
  mirrors its bar to the right and its numbers into the right-hand column with
  the accent on the Arabic final word; the quote deck mirrors its fan, button
  order, and chevron glyphs.
- Reduced motion: FAQ end states apply in one step; the About and method bands
  have no authored motion to gate; the deck's transforms are transition-free
  under `prefers-reduced-motion`.

## Known limits (deliberate, documented, not silently ignored)

1. **Locales are not in the URL.** One URL serves all three languages, so no
   `hreflang` alternates are published. Adding `/fr/`, `/en/`, `/ar/` routes is
   the prerequisite (see `PRD.md` §9).
2. **Client rendering only.** Titles, meta tags, and JSON-LD are applied after
   JavaScript runs; prerendering is needed before launch for crawlers that do
   not execute JavaScript.
3. **Edits are browser-local until published.** The admin edits a local working
   copy and an explicit publish sends it to Postgres (`content_document`); the
   public site reads the published projection from `/api/content`. Visitors
   never submit data: contact is WhatsApp and phone only, with no form and no
   newsletter.
4. **The admin requires the API.** With a reachable content server, sign-in is
   against the operator account (scrypt hash, httpOnly session cookie). The
   browser-only demo gate (`VITE_DEMO_ADMIN`) exists for a dev build with no
   server and cannot publish. Production builds refuse it.
5. **Analytics are sample data**, labelled as such in the dashboard.
6. **Photography is illustrative stock imagery** (Unsplash classroom scenes)
   with generic alt text — it identifies no student of the school. Replace with
   real center photos when they are available.
7. **WhatsApp** links are derived from the school's published phone number;
   confirm that number accepts WhatsApp before promoting the CTA.
8. **Tailwind v4 stays** as the base reset (`@import 'tailwindcss'` in
   `globals.css`) and the admin token bridge; it is a real dependency, not a
   leftover.
9. The `components/ui` kit keeps primitives that no page uses yet; they are
   part of the kit's surface, and their labels are now props or translated
   rather than hardcoded.
10. **`uploads/` in the repo root is not content.** Nineteen untracked WebP
    images (`image.webp`, `image-2.webp` … `image-19.webp`, ~1.8 MB total) are
    referenced nowhere in the app. They are git-ignored so they cannot slip
    into a commit; the files are left on disk for the owner to keep or delete.
    Media the school actually uses belongs in the admin media library (and is
    subject to the upload size note in Launch hardening).

## Launch hardening (Vercel target, WhatsApp + phone only contact)

Before the first commit/deploy, the following audit items were fixed and the
WhatsApp + phone only decision was applied across public site, admin, backend
schemas, CSS and docs. Status of every open item:

| ID | Item | Status |
|---|---|---|
| B1 | `vercel.json` at repo root: Vite build, root `api/` functions, SPA fallback excluding `/api/`, security headers/CSP, cache rules, Node 24 pinned | **Done** |
| B2 | Commit and push the working tree before deploying from GitHub | **Open — pending** |
| B3 | WhatsApp + phone only contact: no forms, no newsletter, no email contact; `messages`/`subscribers` retired in UI, schemas, CSS and docs; admin copy trimmed (FR/EN/AR) | **Done** |
| B5 | Dependency audit: `npm audit --audit-level=high` exits 0 with 0 vulnerabilities (Vite 6.4.6, React Router 7.18.8, DOMPurify 3.5.2, es-toolkit 1.54.0, semver 6.3.2, Zod 4.6.7, i18next 26.7.2) | **Done** |
| H1 | 2 MB request body cap vs base64 media uploads: large image uploads can still exceed the cap (413) | **Open** |
| H2 | Login throttle: failures are keyed per `(client address, email)` (8 per 15 min) plus a per-address bucket (40 per 15 min, stops email spraying), with a bounded map (10 000 keys, expired entries pruned, oldest evicted). Address position keys stop an attacker on another IP from locking the operator out; a successful sign-in clears both buckets. Still per function instance — put rate limiting at the edge as well | **Done (per-instance residual)** |
| H3 | `/api/content` sends `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300`; every other API response is `no-store`. The admin-only `media` document (base64 images) is no longer part of the public projection | **Done** |
| H4 | Verify CSP and security headers in the browser on the live Vercel domain | **Open — needs deploy** |
| H5 | `LOCAL_CONTENT_STORE=true` is ignored when `VERCEL_ENV=production` or `NODE_ENV=production`, so a copied local variable cannot swap production onto the file store | **Done** |
| H6 | Client-rendered SEO: titles/meta/JSON-LD apply after JS; prerender before relying on crawlers | **Open** |
| M1 | No Neon backup/restore procedure documented or tested | **Open** |
| M2 | A failed public content load is no longer cached; the next mount retries instead of staying on fallback copy for the session | **Done** |
| M3 | Demo/placeholder surface: `demoSeed`, sample analytics, seeded draft testimonials, Unsplash photos, `llms.txt` | **Open** |
| M4 | Session cookie clearing carries `Secure` in production; login and logout POSTs require `content-type: application/json` (415 otherwise), matching document writes | **Done** |
| M5 | `verifyPassword` rejects non-string/malformed stored hashes (wrong part count, version ≠ `v1`, empty salt, not 128 lower-case hex chars) before scrypt, and checks buffer lengths before `timingSafeEqual` | **Done** |
| M6 | Single public JS chunk ≈ 753 kB (≈ 249 kB gzip) plus admin chunks; code-split before judging performance | **Open** |
| M7 | This audit refreshed (stale form/newsletter/messages lines, known limits, hardening status); `uploads/` git-ignored | **Done** |

Tests added for H2, H3, H5, M2, M4 and M5 in `tests/serverApi.test.ts`,
`tests/runtime.test.ts` and `tests/contentClient.test.ts`.

Notes on the hardening batch:
- Admin document endpoints return `Cache-Control: no-store` along with the
  other API JSON responses; only `GET /api/content` opts into caching.
- The public content projection now contains `landing`, `pages`, `settings`,
  `records.*` (published only) and `blog` (published only). `media` is fetched
  by the console through the authenticated `/api/admin/documents` endpoint.
- The throttle remains in-memory per serverless instance; a multi-instance
  deployment needs an edge/WAF rate limit (Vercel Firewall or similar) for a
  hard guarantee.

## Verification performed

The blocks below record the audit-day state (5 test files at the time). The
current suite is 22 files / 147 passed + 1 skipped (Postgres-gated); see
**Launch hardening** above for the latest verification.

Commands (all green):

```sh
npm run typecheck   # tsc -b, strict
npm test            # 5 files / 21 tests: store persistence, SEO assets, URL safety, admin gate, settings
npm run build       # tsc -b + vite build (≈40 s) + SEO asset generation
```

Browser checks (Chrome DevTools, desktop + mobile viewport):

- `/` in fr, en, ar: hero slides, facts strip, services, process, FAQ, CTA,
  footer — no fabricated names, figures, or quotes; console clean.
- Arabic: `lang=ar`, `dir=rtl`, RTL computed direction on nav/hero/footer,
  Arabic title/description/`og:locale`, counter reads `01 / 03` (see #19).
- `/about`, `/courses`, `/stories`, `/team`, `/testimonials`: honest copy and
  empty states; testimonials render nothing invented.
- `/blog`: six seeded articles listed, search/filter present; newsletter
  signup works and stores the address locally; console/issues panel clean.
- `/blog/...` article pages reachable from the grid.
- `/contact`: no fake email anywhere, real address/phone, WhatsApp and
  Instagram links, translated form labels, attachment label associated.
- Unknown path: 404 inside the layout with nav, footer, and its own title.
- Mobile: drawer opens as an `aria-modal` dialog, locks scroll, moves focus
  inside, closes on Escape, and returns focus to the toggle.
- Reduced motion: autoplay off, slide background animation `none`.
- Admin: demo login, dashboard counters, messages page (empty state +
  subscribers panel showing the address collected on `/blog`), settings page
  honest notice, `aria-pressed` tab group, dashboard analytics labelled demo.
- Admin → public: a hero override written into the admin store rendered on the
  homepage; removing the key restored the seeded slides.
- Admin redesign (Oura world): all eight admin surfaces walked in fr/en/ar —
  dashboard, content, courses (editor + delete modal), stories, team, blog
  (rich-text toolbar), testimonials, media (editor), messages (empty state +
  subscribers), settings (all six tabs) — plus login. Verified: the scoped
  tokens ignore the site's dark toggle (`color-scheme: light`), the single
  authored motion (stat rise) is `prefers-reduced-motion` gated, focus rings
  are blue and visible, modals are centered with Escape close and an ink
  backdrop, tables scroll inside their panels at 390px, and the topbar wraps
  instead of overflowing on mobile. Console clean on every page.

Not re-verified automatically: real-device screen readers, Lighthouse scores
(available via `npx lighthouse`), and the hosting-specific 404/redirect
behaviour — see `DEPLOYMENT.md`.
