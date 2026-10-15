# Deployment readiness

This repository is a Vite single-page app (one app at the repo root — there is
no separate `frontend/` copy). Public pages and the demo admin read and write
browser-local state; there is no production API and no real admin
authentication yet.

## Build and verify

```sh
npm ci
npm run typecheck   # TypeScript project references, strict
npm test            # Vitest: store persistence, SEO assets, URL safety, admin gate, settings
npm run build       # tsc -b + vite build + scripts/generate-seo-assets.mjs
npm audit --audit-level=high
```

Set `SITE_URL` to the final HTTPS origin in the hosting environment before the
build. `scripts/generate-seo-assets.mjs` then writes `dist/sitemap.xml` and
appends the absolute sitemap URL to `dist/robots.txt`. Without `SITE_URL` the
sitemap is deliberately omitted instead of publishing placeholder URLs;
`tests/seoAssets.test.ts` keeps that behaviour and the route list honest.

## Where the data lives

Everything the school edits in the admin panel is stored in the browser that
made the edit:

| Key | Contents |
|---|---|
| `oh-admin-content` | Courses, student stories, team, testimonials, blog posts, hero override, activity log |
| `oh-site-settings` | Contact details, theme, enabled locales, per-route SEO, email settings |
| `oh-demo-submissions` | Contact-form messages and newsletter subscribers |
| `oh-media-library` | Media entries |
| `oh-language`, `oh-preferences` | Visitor language and theme |

Consequences to plan for:

- An edit is visible on that device only; it is not shared with other
  computers, phones, or visitors.
- Clearing site data resets the admin content to the seeded state (seeded
  example records are drafts and never publish).
- The contact form and newsletter do not deliver anything. Replace
  `useSubmissions().saveMessage`/`subscribe` with a real endpoint before the
  site is presented as accepting enquiries.

## Demo admin gate

- The demo login only works when `VITE_DEMO_ADMIN === 'true'` **and** the build
  is a dev build. Production builds refuse every credential, so `/admin` stays
  unreachable until a backend with real authentication replaces it.
- Keep the flag in local `.env` only (it is git-ignored; `.env.example`
  documents it).

## Hosting requirements

- Serve `dist/` and fall back to `index.html` for client-side routes. A static
  fallback returns HTTP 200 for unknown paths (a soft 404); check the host's
  real 404 behaviour before indexing.
- Add HTTPS and security response headers at the edge: HSTS once TLS is
  confirmed, `X-Content-Type-Options`, `Referrer-Policy`, and a tested CSP. The
  CSP must allow Google Fonts, Unsplash images, Google Maps links, and the
  inline styles the design system relies on.
- Serve the app from a single origin; the sitemap and canonical URLs assume it.

## SEO limitations to resolve before launch

- This is client-rendered. Route titles, canonicals, Open Graph tags, and the
  Organization JSON-LD are applied after JavaScript runs, so crawlers that do
  not execute JavaScript only see the French shell metadata. Prerender or
  server-render the public routes for reliable initial metadata.
- Language selection changes content without changing the URL. Do not publish
  `hreflang` alternates until each language has a distinct, crawlable URL
  (`/fr/`, `/en/`, `/ar/`).
- The sitemap lists the public routes plus the seeded blog posts. If the school
  publishes new posts, either add the route list to a build-time source or
  prerender the blog, then extend `tests/seoAssets.test.ts` accordingly.

## Content checklist before this goes live for the school

1. Replace the illustrative Unsplash classroom photos with real center photos
   (with consent for anyone recognisable), and update alt text.
2. Confirm the phone number accepts calls and WhatsApp; update
   `siteSettings.general` if the number changes.
3. Decide whether to publish a contact email. The default is empty and the
   email row simply does not render.
4. Publish real team members and testimonials (or keep the honest empty
   states). Never publish invented names, quotes, results, or certifications.
5. Set real opening hours once the school confirms them; the current copy tells
   visitors to ask the center.
6. Wire the contact form and newsletter to a real destination before promising
   a reply.
