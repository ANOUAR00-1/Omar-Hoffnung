# Deployment readiness

This repository is organized as a modular monorepo with clean separation between
`frontend/` (Vite single-page application) and `backend/` (Node.js runtime, API
routes, and database tools). Public pages and the demo admin read and write
browser-local state; production persistence is provided by PostgreSQL via the
backend content API.

## Build and verify

```sh
npm ci
npm run typecheck   # TypeScript project references across workspaces, strict
npm test            # Vitest: store persistence, SEO assets, URL safety, admin gate, settings
npm run build       # Frontend build: tsc -b + vite build + generate-seo-assets
npm audit --audit-level=high
```

Set `SITE_URL` to the final HTTPS origin in the hosting environment before the
build. `frontend/scripts/generate-seo-assets.mjs` then writes `dist/sitemap.xml` and
appends the absolute sitemap URL to `dist/robots.txt`. Without `SITE_URL` the
sitemap is deliberately omitted instead of publishing placeholder URLs;
`tests/seoAssets.test.ts` keeps that behaviour and the route list honest.

## Where the data lives

The console edits a **local working copy** and publishing is an explicit act.
Two layers exist, and it matters which one a given edit landed in:

| Layer | Holds | Reaches visitors |
|---|---|---|
| `localStorage` (`oh-landing-content`, `oh-admin-content`, `oh-site-settings`, `oh-media-library`, `oh-language`, `oh-preferences`) | Every edit the moment it is made, plus the activity log and the console's own language | Only on that device |
| Postgres `content_document` (namespaces `landing`, `records.*`, `blog`, `media`, `settings`) | What somebody pressed **Publication → Publier les modifications** with | Yes — published content is read by every visitor |

Publishing is deliberately not automatic. A background push would turn a
half-written headline into a live page. Revisions are tracked per namespace, so
a publish that arrives after someone else saved is refused with a 409 and the
console says to load the server version first.

Two things never leave the browser, and that is a privacy decision rather than
unfinished work:

- **Enquiries.** The public site takes no form submissions: contact is WhatsApp
  and phone only (`wa.me/...` and `tel:` links), so no message or subscriber data
  is collected or stored anywhere. The API also refuses the retired `messages`
  and `subscribers` document namespaces.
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
OPERATOR_EMAIL=… OPERATOR_PASSWORD=… npm run db:operator:rotate  # replaces it, drops the sessions
npm run api:dev         # http://localhost:8787, proxied at /api by `npm run dev`
```

There is no default operator password in this repository and none will be
invented. `DATABASE_URL` (or Vercel's `POSTGRES_URL`) is what turns the API on;
without it every endpoint answers `503 content-api-not-configured` and the
console quietly stays in local mode.

## Deploying on Vercel

`vercel.json` at the repository root configures the deployment:

- **Build:** `npm ci` at the root installs both workspaces, and `npm run build`
  builds the Vite app into `frontend/dist`. With `SITE_URL` set, the build also
  writes the sitemap and the robots `Sitemap` directive.
- **Functions:** the root `api/` folder is the Vercel Node function surface.
  Every route re-exports the handler in `backend/server/bridge.ts`; Vercel
  routes by file path and the handler matches on the original URL. Node 24 is
  pinned by `engines.node` in the root `package.json`.
- **Routing:** every path except `/api/...` falls back to `/index.html`, so
  client-side routes such as `/courses` and `/admin` survive a refresh.
- **Headers:** HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy` and a Content-Security-Policy are sent on every response.
  Hashed files under `/assets/` are cached for a year; `index.html` must be
  revalidated. The CSP allows only self-hosted scripts and permits
  `'unsafe-inline'` styles because React and the design system set style
  attributes. The external allowances are Fontshare and Google Fonts
  (styles/fonts), YouTube no-cookie and Google Maps (frames), and HTTPS images
  (the Unsplash photos now, uploaded or linked media later). Update
  `vercel.json` in the same change whenever a new font, script, frame or API
  origin is introduced, and check the browser console for CSP violations.

Set these environment variables in the Vercel project:

| Variable | Environment | Purpose |
|---|---|---|
| `SITE_URL` | Production (and Preview if wanted) | Final HTTPS origin, read at build time to generate `sitemap.xml` and the robots directive |
| `DATABASE_URL` (or `POSTGRES_URL`) | Production and Preview | Pooled runtime connection for the content API |
| `DATABASE_URL_UNPOOLED` | Production and Preview, optional | Direct connection used only for the idempotent schema setup |
| `OPERATOR_EMAIL`, `OPERATOR_PASSWORD` | Local or CI shell only | Inputs to `npm run db:operator`; never needed by the running site |

Do not set `VITE_DEMO_ADMIN=true` or `LOCAL_CONTENT_STORE=true` in production.
The demo admin is a development-only path, and the local content store is a
developer switch; production should read and write Postgres only. As a
guardrail, `LOCAL_CONTENT_STORE=true` is ignored when `VERCEL_ENV` or
`NODE_ENV` is `production`, so a copied local `.env` cannot move a live
deployment onto the file store. The schema is
applied on the first API request, so a fresh database needs no separate release
step. Create the operator once against the same database with
`npm run db:operator`; no credential belongs in Vercel or in the repository.

Deploy from the repository root and keep the Vercel Root Directory empty: the
root `api/` functions and the workspace lockfile live there, so pointing Vercel
at `frontend/` would drop the API and the install step.

Vercel project names must be lowercase. When importing the GitHub repository
(`Omar-Hoffnung`) or linking the CLI from a local folder such as
`Omar-Hoffnung-2`, set the project name to a lowercase slug (for example
`omar-hoffnung-2`) — `vercel build` fails with a 400 if it has to infer a name
from a folder containing capitals. The project name does not affect routing or
the build; the `api/` folder and `vercel.json` in this repository do.

## Working locally without a database

The console does not need Postgres to be worked on. `npm run db:seed:local`
writes the same authored content **and an operator account** to
`backend/.local/state.json` — one git-ignored file — and the API serves that
file when there is no database:

```bash
OPERATOR_EMAIL=admin@omars-hoffnung.demo OPERATOR_PASSWORD=your-long-passphrase npm run db:seed:local
npm run api:dev            # http://localhost:8787, now backed by the local file
```

- The local store keeps the database's rules: scrypt-hashed password, session
  cookies that only store a hash, and a revision per document, so a conflicting
  write is still refused instead of silently overwritten.
- The operator account is **the one you choose** — the same e-mail and password
  you use for Neon, so there is no second credential to remember. With no
  `OPERATOR_PASSWORD`, the seeder generates one and prints it once; a password
  has no place in a repository, but it should not have to be invented by hand.
- `npm run db:operator:local` seeds only the operator (use it to create the
  account without touching content), `npm run db:seed:local -- --force`
  rewrites the content namespaces as well.
- **Rotating a password** is explicit: `npm run db:operator:rotate` (Neon) and
  `npm run db:operator:local:rotate` (the file store) replace the stored hash
  and drop that operator's sessions — a leaked session must not survive the
  password it was leaked with. Without the flag, an existing operator is left
  alone, so a typo in `OPERATOR_PASSWORD` can never lock the school out of its
  own console.
- Already have a database URL? Set `LOCAL_CONTENT_STORE=true` and the API uses
  the file store **instead** of the database — the same seeded admin, no cloud
  writes while you work.
- Until the file exists the API keeps answering `503`, which is what keeps the
  browser-only demo gate (`VITE_DEMO_ADMIN`) meaningful: with a live API the
  login page shows the operator route, and without one it offers the demo
  credentials.
- The file is local state, not project content: it is in `.gitignore`, and
  deleting it resets the local console completely.

## Demo admin gate

- With a reachable content server, `/admin` signs in against it: scrypt-hashed
  password, httpOnly `SameSite=Lax` session cookie, and the server answers for
  every write. The session probe runs before the guard decides, so reloading a
  signed-in console does not bounce the operator.
- The demo login only works when `VITE_DEMO_ADMIN === 'true'`, the build is a
  dev build, **and** the server could not be reached. It is a way to open the
  interface, not a way to publish: the write endpoints refuse it.
- The login page probes the API before it offers anything: with a live API it
  shows *Serveur connecté — connectez-vous avec le compte opérateur* and hides
  the bundled demo credentials, because the database's operator account has its
  own password. The demo block comes back only when the API cannot answer.
- Keep the flag in local `.env` only (it is git-ignored; `.env.example`
  documents it).
- Repeated failed passwords are throttled for 15 minutes: 8 failures per
  (client address, email) and 40 failures per client address across any email,
  so guessing or spraying is slow while a stranger cannot lock the operator out
  from another address. Successful sign-ins clear both buckets and never count
  toward the limit. The counter lives in the function instance, so put a second
  rate limit at the edge (Vercel Firewall or similar) for a hard guarantee.
- Login and logout POSTs (like document writes) require
  `content-type: application/json`; anything else gets `415`. The session
  cookie is `HttpOnly; SameSite=Lax; Secure` in production, including the
  clearing cookie sent on logout.
- API responses are `Cache-Control: no-store`, except `GET /api/content`,
  which allows a short CDN cache (`s-maxage=60`,
  `stale-while-revalidate=300`) so a publish reaches visitors within a minute.
  The public projection never includes the admin-only `media` document.

## Hosting requirements

These are configured for Vercel by `vercel.json`; reproduce them if the site
ever moves to another host:

- Serve `frontend/dist/` and fall back to `index.html` for client-side routes
  other than `/api/...`. A static fallback returns HTTP 200 for unknown paths (a
  soft 404); check the host's real 404 behaviour before indexing.
- Terminate TLS and send the security headers listed under **Deploying on
  Vercel**: HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, and the tested CSP. After any change
  to fonts, embeds, media hosting or scripts, load every public page and the
  admin console with the browser console open and fix any CSP violation.
- Serve the app and the API from a single origin; the sitemap, canonical URLs
  and the session cookie all assume it.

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
3. Confirm the contact copy is honest: the site offers WhatsApp and phone only,
   with no contact form and no newsletter. Reply to WhatsApp/phone enquiries on
   those channels since that is what the site promises.
4. Publish real team members and testimonials (or keep the honest empty
   states). Never publish invented names, quotes, results, or certifications.
5. Set real opening hours once the school confirms them; the current copy tells
   visitors to ask the center.
