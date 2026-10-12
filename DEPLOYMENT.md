# Deployment readiness

This project currently builds a Vite single-page app. The public pages and demo
admin use browser-local state; there is no production API or real admin
authentication.

## Build

```sh
npm ci
npm test
npm run typecheck
npm audit --audit-level=high
# Set SITE_URL to the final HTTPS origin in the hosting environment, then:
npm run build
```

Set `SITE_URL` in the deployment environment to the final HTTPS origin. The
build writes `dist/sitemap.xml` and appends its absolute URL to `dist/robots.txt`.
When `SITE_URL` is missing, the build deliberately omits the sitemap instead
of publishing placeholder `example.com` URLs.

## Hosting requirements

- Configure the host to serve `dist/` and fall back to `index.html` for the
  client-side routes. A static SPA fallback can return HTTP 200 for unknown
  paths (a soft 404); verify the host's real 404 behavior before indexing.
- Add HTTPS and security response headers at the hosting edge: HSTS after TLS
  is confirmed, `X-Content-Type-Options`, `Referrer-Policy`, and a tested CSP.
  The CSP must account for Google Fonts, Unsplash, Google Maps, and runtime
  inline styles before enforcing it.
- Keep `VITE_DEMO_ADMIN` for local development only. Production builds disable
  the demo login regardless of the local `.env` value. Enable real admin use
  only after a backend authentication/API replaces browser-local demo state.

## SEO limitations to resolve before launch

- This is client-rendered. Route titles, canonicals, Open Graph tags, and
  Organization JSON-LD are applied after JavaScript runs; social crawlers and
  bots without rendering may only see the French shell metadata. Prerender or
  server-render the public routes for reliable initial HTML metadata.
- Language selection currently changes content without changing the URL.
  Do not publish `hreflang` alternates until each language has a distinct,
  crawlable URL (for example `/fr/`, `/en/`, and `/ar/`).
- The generated sitemap contains the current public routes and seeded blog
  posts. If new published posts are added to the demo store, regenerate the
  sitemap route list or move blog content into a build-time/server data source.
