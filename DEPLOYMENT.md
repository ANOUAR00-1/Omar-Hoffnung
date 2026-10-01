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

The console edits a **local working copy** and publishing is an explicit act.
Two layers exist, and it matters which one a given edit landed in:

| Layer | Holds | Reaches visitors |
|---|---|---|
| `localStorage` (`oh-landing-content`, `oh-admin-content`, `oh-site-settings`, `oh-media-library`, `oh-demo-submissions`, `oh-language`, `oh-preferences`) | Every edit the moment it is made, plus the activity log and the console's own language | Only on that device |
| Postgres `content_document` (namespaces `landing`, `records.*`, `blog`, `media`, `settings`) | What somebody pressed **Publication → Publier les modifications** with | Yes — published content is read by every visitor |

Publishing is deliberately not automatic. A background push would turn a
half-written headline into a live page. Revisions are tracked per namespace, so
a publish that arrives after someone else saved is refused with a 409 and the
console says to load the server version first.

Two things never leave the browser, and that is a privacy decision rather than
unfinished work:

- **Inbox messages and newsletter subscribers.** The public form still stores
  locally. Before the site is presented as accepting enquiries, replace
  `useSubmissions().saveMessage`/`subscribe` with a real endpoint and say so in
  the form's own copy — today the form tells people their message stays on
  their device, and that sentence must stay true.
- **SMTP credentials** (`EmailSettings`). The settings document sent to the
  server contains general, theme, locales and SEO only.

Consequences to plan for:

- Clearing site data resets the local copy; published content is unaffected and
  is re-read from the server on the next visit.
- Seeded example learner records are written as **drafts** on the server too, so
  unapproved names and quotes cannot reach a live site through a seed script.
- A namespace the server has never stored arrives as `null` and falls back to
  the copy in source. A fresh deployment therefore still renders the site as
  written, not an empty page.

## Running the content server

```bash
docker run -d --name oh-pg -e POSTGRES_PASSWORD=… -e POSTGRES_DB=oh_console -p 55432:5432 postgres:17-alpine
export DATABASE_URL='postgres://postgres:…@localhost:55432/oh_console'

npm run db:migrate      # additive, idempotent
npm run db:seed         # writes the authored content; skips namespaces already stored
npm run db:seed -- --force
OPERATOR_EMAIL=… OPERATOR_PASSWORD=… npm run db:operator   # ≥14 characters, env only
npm run api:dev         # http://localhost:8787, proxied at /api by `npm run dev`
```

There is no default operator password in this repository and none will be
invented. `DATABASE_URL` (or Vercel's `POSTGRES_URL`) is what turns the API on;
without it every endpoint answers `503 content-api-not-configured` and the
console quietly stays in local mode.

On Vercel, `api/` deploys as Node functions against the same handlers, and the
schema is applied on the first request so a new database works without a
separate release step.

## Demo admin gate

- With a reachable content server, `/admin` signs in against it: scrypt-hashed
  password, httpOnly `SameSite=Lax` session cookie, and the server answers for
  every write. The session probe runs before the guard decides, so reloading a
  signed-in console does not bounce the operator.
- The demo login only works when `VITE_DEMO_ADMIN === 'true'`, the build is a
  dev build, **and** the server could not be reached. It is a way to open the
  interface, not a way to publish: the write endpoints refuse it.
- Keep the flag in local `.env` only (it is git-ignored; `.env.example`
  documents it).
- Repeated failed passwords are throttled per account for 15 minutes. Successful
  sign-ins never count toward it. The counter lives in the function instance,
  so a real deployment should put rate limiting at the edge as well.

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
