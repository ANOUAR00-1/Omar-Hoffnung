# PRD: Omars Hoffnung — German language center website

## 1. Summary

Omars Hoffnung is a German-language center in Agadir, Morocco (Rue Iligh n° 20,
Cité Salam). This repository is its public website plus a local demo
administration panel. The site answers the practical questions a prospective
learner has — which levels exist, how teaching works, where the center is, how
to get in touch — in French, English, and Arabic.

## 2. Goals

1. Explain the offer clearly: German courses from A1 to B2, one step at a time.
2. Make the next step obvious: call, WhatsApp, Instagram, or the contact form.
3. Be trustworthy by publishing only what the school can stand behind. No
   invented staff, quotes, results, statistics, or certifications.
4. Work properly in all three languages, including right-to-left Arabic.
5. Let the school maintain the parts that change (courses, team, stories,
   testimonials, blog, hero text, contact details, SEO) without a developer.

## 3. Non-goals (this build)

- Browser-local **working copy** with explicit publishing to a small content
  API. There is a database and a server-side API, but no automatic sync: an edit
  is local until an operator publishes it.
- Real operator authentication against that API, plus a local demo gate for
  development that refuses every credential in production builds.
- No online booking, payment, or enrollment; enrollment happens by contact.
- No multi-device sync of *unpublished* edits — each device keeps its own
  working copy until it publishes or pulls.
- No URL-based locales and no prerendering (see §9).

## 4. Tech stack (as built)

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite 6, TypeScript (strict) |
| Routing | React Router v7 (`BrowserRouter`, lazy routes) |
| Styling | Tailwind v4 base reset + project CSS design system (`swiss-brutalist.css`) + `admin.css` |
| Animation | `motion` (Framer Motion) with `MotionConfig reducedMotion="user"` |
| i18n | react-i18next + i18next, typed copy modules (no JSON bundles) |
| State | Zustand v5 with `persist` (localStorage) |
| Forms | react-hook-form + zod resolvers |
| Rich text | TipTap (admin blog editor), sanitised with DOMPurify |
| Charts | Recharts (admin dashboard, clearly labelled demo data) |
| Icons | lucide-react |
| Tests | Vitest (`tests/`), run by `npm test` |

## 5. Information architecture

| Route | Page | Notes |
|---|---|---|
| `/` | Home | Hero slides, honest facts strip, approach, course levels, method, testimonials (published only), FAQ, contact band |
| `/about` | L'école | School story, values, address/phone from settings |
| `/courses` | Cours | A1–B2 levels (admin records when present), methods, FAQ |
| `/stories` | Parcours | Learning goals; learner stories when published |
| `/team` | Équipe | Team members when published, otherwise how the center supports learners |
| `/testimonials` | Avis | Published testimonials only, otherwise an honest empty state |
| `/blog` | Blog | Search, topic filter, article grid, newsletter signup |
| `/blog/:slug` | Article | Trilingual article body, share, related posts |
| `/contact` | Contact | Details, WhatsApp, map link, demo contact form with attachment |
| any other path | 404 | Inside the public layout, sets its own title |
| `/admin/*` | Admin | Dashboard, Pages (copy + composition per page), collections, blog, messages, media, settings |

## 6. Content model and sources of truth

Public copy is code-owned and trilingual; dynamic content is store-owned.

| Source | Owns |
|---|---|
| `src/data/content.ts` | The school's voice: sections for every public page (fr/en/ar) + `common` UI labels |
| `src/data/landingCopy.ts` | Redesign UI chrome: kickers, tags, CTAs, stats, aria labels, empty states |
| `src/data/phase4.ts` | Blog articles and contact/blog chrome, plus questions/subjects |
| `src/data/heroSlides.ts` | Home hero slides (fr/en/ar) |
| `src/data/adminCopy.ts` | Admin panel labels and notices, including all Pages names and section labels (fr/en/ar) |
| `src/data/pageRegistry.ts` | Every public page, its sections, required/pinned flags and editable field paths |
| `src/store/pageLayout.ts` | Per-page composition (`oh-page-layout` v1): section order and hidden list, shared by all languages |
| `src/store/landingContent.ts` | Sparse per-locale copy overrides (`oh-landing-content` v1) |
| `src/store/adminContent.ts` | Courses, stories, team, testimonials, blog posts, activity log |
| `src/store/siteSettings.ts` | Contact details, theme, enabled locales, per-route SEO, email settings |
| `src/store/submissions.ts` | Contact-form messages and newsletter subscribers |
| `src/store/mediaLibrary.ts` | Media entries (URL, alt text, folder) |

Example content is allowed to exist so the admin editor is never blank, but it
ships as `draft` and is never published: seeded example records use ids
prefixed `demo-`, and the persistence sanitizer demotes any stored `demo-*`
record that was published by an older version.

## 7. Honesty policy (non-negotiable)

- Name a staff member only when the school has given the name and consent.
- Show testimonials only when the school has collected and approved them.
- Never publish success rates, visa counts, exam pass rates, or certification
  claims that the school has not confirmed.
- Label demo behaviour wherever a visitor could otherwise be misled: the
  contact form and newsletter state that data stays on the device, and admin
  analytics are labelled as sample data.
- When there is nothing honest to show, show an honest empty state that
  explains how to reach the school instead.

## 8. Localization

- Three locales: `fr` (default), `en`, `ar`. A locale switcher exists in the
  public header (desktop and mobile drawer). The console has its own locale,
  defaulting to French on first run and stored separately (`oh-admin-language`)
  once changed, and the Pages editor has FR/EN/AR pills for the content
  language being edited.
- Arabic renders right-to-left: `<html lang>` and `<html dir>` are updated on
  every language change, and the layout uses logical properties throughout.
- Titles, meta descriptions, Open Graph locale, and the Organization JSON-LD
  follow the active language.
- The choice is persisted (`oh-language` plus i18next's own storage), so it
  survives a reload. It is *not* in the URL — see §9.

## 9. SEO limitations to resolve before launch

- Client-rendered: route titles, canonicals, Open Graph tags, and Organization
  JSON-LD are applied after JavaScript runs. Prerender or server-render the
  public routes for crawlers that do not execute JavaScript.
- Locales share one URL. Do not publish `hreflang` alternates until each
  language has a distinct crawlable URL (`/fr/`, `/en/`, `/ar/`).
- `scripts/generate-seo-assets.mjs` writes `sitemap.xml`/`robots.txt` only when
  `SITE_URL` is a real HTTPS origin; otherwise the sitemap is deliberately
  omitted instead of publishing placeholder URLs. `tests/seoAssets.test.ts`
  fails if the route list drifts from the app or from the seeded blog posts.

## 10. Admin experience

- Gated by demo credentials that only exist when `VITE_DEMO_ADMIN === 'true'`
  **and** the build is a dev build. Production refuses all credentials.
- What is editable: every public page's copy in FR/EN/AR and its section order
  and visibility via **Pages**; courses, student stories, team, testimonials,
  blog posts (TipTap body, per-language), contact details, theme colours,
  enabled locales, per-route SEO titles/descriptions, email settings, and the
  media library. Copy is per language; composition is shared.
- Notices are honest: every admin screen states that data is stored in the
  browser, that the analytics shown are sample data, and that messages are not
  transmitted to the school.
- Public pages react to admin changes in the same tab immediately, because
  both read the same stores.

## 11. Accessibility requirements

Target WCAG 2.1 AA: semantic landmarks and heading order, a skip link,
keyboard-operable navigation (the mobile drawer is an `aria-modal` dialog with
Escape-to-close and focus returned to its toggle, plus a body scroll lock),
labelled form fields with `id` and `autocomplete`, translated aria labels, and
`prefers-reduced-motion` honoured for autoplay, zoom, marquee, and reveal
animations.

## 12. Verification

```sh
npm run typecheck   # TypeScript, strict, no unused locals
npm test            # registry parity, page layout, server API, content client, stores, SEO, URL safety, admin gate
npm run build       # tsc -b + vite build + SEO asset generation
```

Manual checks recorded in `AUDIT.md`: the three locales (including RTL),
mobile drawer behaviour, reduced motion, contact/newsletter submission, and
browser console/issue panels on every public route.
