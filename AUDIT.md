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
| 6 | Placeholder contact details and invented opening hours. | `contactEmail` defaults to empty and any `.demo` address is sanitized away, so the footer/contact page simply omit an email row instead of showing a fake one. Hours read "contact the center for current hours" — the real phone, address, and Instagram link come from the school's own data. |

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
| 14 | A partial or hand-edited localStorage payload white-screened the public site (`Cannot read properties of undefined`). | `adminContent`, `siteSettings`, `submissions`, and `mediaLibrary` now re-run their sanitizers from `merge`, so any stored payload is normalized on every hydration, while an absent payload keeps the seeded defaults. Covered by `tests/storePersistence.test.ts` (a fix of mine initially broke the fresh-install path by sanitizing "nothing" — the test now pins both cases). |
| 15 | `npm test` failed because vitest collected test files inside agent-skill folders (`.agents/`, `.aider-desk/`). | `vite.config.ts` restricts the suite to `tests/` and `src/`. |
| 16 | The admin panel showed a stale "planned for phase 6" notice, and newsletter subscribers were collected but invisible. | The settings screen now states plainly that settings live in this browser and are not sent to a server. The messages screen gained a subscribers panel with a working `mailto:` for each address; verified end-to-end (subscribe on `/blog` → subscriber listed in admin). |
| 17 | The catch-all 404 rendered outside the layout, so it had no nav/footer and kept the generic static title. | The catch-all route moved inside the public layout; the 404 now shows the nav and footer and sets "Cette page est introuvable. | Omars Hoffnung". |
| 18 | Form fields missed `id`/`name`/`autocomplete`, and the attachment input had no associated label. | Added, and the newsletter/contact/search inputs carry translated accessible names. Chrome's Issues panel is now clean on `/blog` and `/contact`. |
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

## Known limits (deliberate, documented, not silently ignored)

1. **Locales are not in the URL.** One URL serves all three languages, so no
   `hreflang` alternates are published. Adding `/fr/`, `/en/`, `/ar/` routes is
   the prerequisite (see `PRD.md` §9).
2. **Client rendering only.** Titles, meta tags, and JSON-LD are applied after
   JavaScript runs; prerendering is needed before launch for crawlers that do
   not execute JavaScript.
3. **All content is browser-local.** An edit is visible on the device where it
   was made; there is no server, database, or sync. The contact form and
   newsletter store data on the visitor's device and say so in the UI.
4. **The admin is a demo.** Access requires `VITE_DEMO_ADMIN === 'true'` in a
   dev build; production builds refuse every credential. Real admin use needs a
   backend with authentication.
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

## Verification performed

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
