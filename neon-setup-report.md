# Neon Setup & Connection Report

## Verdict

**Frontend ↔ Backend ↔ Neon are fully connected and verified end to end.**
20/20 API checks pass through the Vite proxy, the browser flow works with zero
console errors, and the data was confirmed physically present in Neon.

---

## The bug this audit found and fixed

The backend was **silently talking to the local PostgreSQL**, not Neon.

`backend/scripts/runServer.mjs` loaded only `.env` and `backend/.env`. The Neon
`DATABASE_URL` had been written to `.env.local` — the file `neon env pull`
targets — and it was never read. The API printed "database: configured" and
answered 200 while serving from `localhost:5432/oh_console`. Neon had **0
tables** the whole time.

Proof of the split:

```
local  → db=oh_console    server=::1/128:5432        public_tables=3
neon   → db=neondb        server=169.254.254.254/5432 public_tables=0
```

---

## What changed

| File | Change |
|---|---|
| `backend/scripts/runServer.mjs` | Env loader now reads `.env`, `.env.local`, `backend/.env`, `backend/.env.local` in that precedence order. A shell-exported variable still wins. |
| `backend/server/runtime.ts` | Schema auto-init uses `DATABASE_URL_UNPOOLED` when published (DDL through PgBouncer transaction mode is not reliable). Falls back to the pooled URL when no direct one exists. |
| `backend/server/entries/migrate.ts` | Uses `DATABASE_URL_UNPOOLED` first — migrations need a direct connection. |
| `backend/server/entries/seedContent.ts` | Same — seeding is DDL plus writes. |
| `backend/server/entries/createOperator.ts` | Same. |
| `.env.local` (new, git-ignored) | `DATABASE_URL` = pooled endpoint (app traffic). `DATABASE_URL_UNPOOLED` = direct endpoint (migrations). |
| `.env` | Keeps the local PostgreSQL URL for local-only work. Overridden by `.env.local`. |

**Driver:** unchanged. `pg` (node-postgres) is the correct driver for this
architecture — Node runtime, Vercel functions, and a long-lived local server
that reuses one pool. No ORM, no `@neondatabase/serverless` needed.

**Pooled vs direct** follows Neon's guidance:
- `DATABASE_URL` → `-pooler` endpoint → normal query traffic
- `DATABASE_URL_UNPOOLED` → direct endpoint → migrations, DDL, session state

---

## Verification

### API contract — 20/20 through the Vite proxy (port 5173)

```
PASS  GET /api/content (anonymous) — status 200
PASS    landing namespace present
PASS    records.courses seeded — 3 courses
PASS    blog seeded — 6 posts
PASS    no drafts leaked to public — 0 stories, all published
PASS  PUT /api/admin/documents (anonymous) refused — status 401
PASS  POST /api/auth/login (wrong password) refused — status 401
PASS  POST /api/auth/login — status 200, email admin@omars-hoffnung.demo
PASS  GET /api/auth/session — status 200, admin@omars-hoffnung.demo
PASS  GET /api/admin/documents — status 200
PASS    seeded namespaces stored — landing, records.courses, records.stories,
        records.team, records.testimonials, blog, media
PASS    messages/subscribers private (not public) — absent from public projection
PASS  PUT /api/admin/documents/landing — status 200, rev 4
PASS  GET /api/content reflects the write — value = neon-ok
PASS  PUT with stale rev → 409 conflict — status 409
PASS  PUT invalid document → 422 — status 422
PASS  PUT form-encoded → 415 — status 415
PASS  cleanup write — status 200
PASS  POST /api/auth/logout — status 204
PASS  GET /api/auth/session after logout → 401 — status 401
```

### Data confirmed physically in Neon

```
--- content_document rows ---
blog                     rev=1 array 18749b
landing                  rev=5 object 51b
media                    rev=1 array 978b
records.courses          rev=1 array 2159b
records.stories          rev=1 array 5417b
records.team             rev=1 array 2411b
records.testimonials     rev=1 array 8754b

--- operators ---
admin@omars-hoffnung.demo
```

Demo learner records are stored as `draft` in Neon (3 draft namespaces) and
the public projection filters them out — the honesty rule holds end to end.

### Browser flow — real console against the Neon-backed server

```
publicSite:  title "Apprenez l'allemand à Agadir | Omars Hoffnung", hero present, 14 nav links
login:       POST /api/auth/login → 200 → redirected to /admin
pages list:  11 page cards (Accueil, L'école, Cours, Parcours, Équipe, Avis …), demo menu present
page detail: 15 sections (Hero — carrousel, Chiffres clés, Repères, À propos …)
api calls:   200 /api/content · 200 /api/auth/login · 200 /api/auth/session
errors:      none
console errors/warnings: 0
failed requests: 0
```

### Gates

| Gate | Result |
|---|---|
| `npm run typecheck` | ✅ clean |
| `npm test` | ✅ 107 passed / 1 skipped (18 files) |
| `npm run build` | ✅ green (24.57s) |
| `impeccable detect` | ✅ exit 0 |

---

## Credentials

Operator account created on Neon:

```
email:    admin@omars-hoffnung.demo
password: see OPERATOR_PASSWORD in .env.local (git-ignored, never committed)
```

Created with `npm run db:operator` (env-only, ≥14 chars, no default password in
the repository). The same two values are in `.env.local` so the local seeder
(`npm run db:operator:local`) seeds the file store with the **same** account
and password — one credential for both. Change it before production by running
the same command with new values.

---

## Notes and limitations

- `neon init` / `neon deploy` never completed — the CLI was killed by repeated
  dev-server restarts during the setup window. The functional result was
  achieved by writing `.env.local` directly and linking manually. The Neon
  profile (`DEFAULT`, OAuth) is valid and `neon connection-string` works, so a
  future `neon checkout production` will reconcile cleanly.
- `neon.ts` is present but minimal — no extra services are declared beyond
  default Postgres, which matches `--services postgres`.
- The database has no `settings`, `messages` or `subscribers` document yet: by
  design, the console writes those the first time the school uses those
  screens. `pages` is also absent — a null `pages` document means "no saved
  layout yet", so the console falls back to the registry defaults.
- Contact form messages, newsletter subscribers and image uploads are still
  **browser-local** (localStorage) and do not reach the server. The server-side
  document schemas for `messages`, `subscribers` and `media` exist and are
  validated, but the frontend never POSTs to them.
- The public projection deliberately excludes `messages` and `subscribers`
  (verified above).
