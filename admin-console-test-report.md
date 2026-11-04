# Admin Console — End-to-End Test Report

**Date:** 22 November 2026
**Target:** `http://localhost:5173` (Vite dev server, proxying `/api` to the API on `:8787`)
**Database:** Neon Postgres — project `ep-sweet-lake-bdib1xr9`, database `neondb`
**Operator:** `admin@omars-hoffnung.demo` (created with `npm run db:operator`; the password lives outside the repository)

## Verdict

**The admin console works end to end against the Neon-backed API.**

- All **21 admin routes** render with **0 console errors** and **0 failed requests**.
- **101 browser assertions** across five action suites all pass.
- **21/21 API contract checks** pass through the Vite proxy.
- Publishing physically wrote **9 content namespaces** to Neon, and the public site renders that data.
- One real defect was found and fixed (a `<input type="color">` that received CSS colours it cannot represent).
- Typecheck, unit tests, production build, and `impeccable detect` are green.

No test stubs, no mocked API, no fabricated data. Every check below ran in a real browser, signed in as the operator, against the running server.

Four later addenda record the **admin grid & layout redesign** (Phases 4–7, 25 November 2026): data grids, split views & the page editor, forms & settings, and the polish & proof pass. They were run against the console on port **5175**; every suite above was re-run green at the end of that pass.

---

## How it was tested

The browser automation helper opened Chromium (patchright), signed in through the real login form, and drove the console with real clicks and typing. Each suite watches `pageerror`, `console` errors, and every `/api/*` response, and fails a step if anything new appears.

The suites are deliberately destructive where it is safe (create → edit → publish → delete) and always clean up:
created courses, posts, and media entries were deleted, edited copy was reverted, changed settings were restored, and the final Neon scan reports no QA strings.

---

## Results

| Suite | Surface | Result |
|---|---|---|
| Route sweep | 21 admin routes | **21/21 render**, 0 errors, 0 failed requests |
| Pages editor actions | `/admin/pages/home` | **27/27** |
| Console features | locales, RTL, settings, media, blog, messages, publish, logout, guard | **16/16** |
| Media library | add, search, filter, edit, copy URL, delete | **14/14** |
| Collection & blog CRUD | dashboard, courses, blog, rich text, slugs | **25/25** |
| Settings | 7 tabs, save/persist/restore, theme, locales, users, email, reset, preview | **19/19** |
| API contract | proxy → API → Postgres | **21/21** |

### Route sweep — 21/21

| Route | What rendered |
|---|---|
| `/admin` | Dashboard: 3 panels, 4 H2 groups, quick actions, activity, analytics, "À vérifier" |
| `/admin/pages` | 11 page cards (Accueil … NotFound, Chrome) |
| `/admin/pages/{home,about,courses,stories,team,testimonials,blog,blogPost,contact,notFound,chrome}` | 15, 5, 5, 4, 3, 4, 3, 3, 5, 1, 3 sections respectively — each with its own H1 and section headings |
| `/admin/courses`, `/stories`, `/team`, `/testimonials`, `/blog` | Collection managers with their record lists |
| `/admin/messages` | Messages + newsletter subscribers, honest empty states |
| `/admin/media` | Media library |
| `/admin/settings` | Settings panel |

Sidebar navigation links to all 10 console areas were confirmed.

### Pages editor — 27/27

- A section expands into a `tabpanel`; metric sections expose 4 tab groups + **Advanced last**.
- Copy fields commit on blur, show the modified flag, increment the page's dirty count, turn the page status to "Modifications non publiées", and persist to the store.
- Revert restores the authored copy and clears the flag.
- **FR / EN / AR** content tabs change the copy: EN differs from FR, and AR fields contain Arabic characters.
- Search filters the section list.
- Actions menu: move up (verified reorder), hide (status chip + hidden state), show, reset copy, **reset order behind a confirmation dialog**, aria-live announcements.
- Preview link exists and opens the public page.

### Console features — 16/16

- EN copy differs from FR; AR copy differs from EN with real Arabic text.
- Console language → Arabic flips the whole console to `dir="rtl"` (this is the console language, independent of the content locale tabs).
- Settings exposes 7 tabs.
- Media add flow works; blog lists seeded posts; messages show honest empty states.
- Publish panel reports the server online; publish succeeds; pull succeeds.
- Logout returns to login; the admin guard blocks a signed-out visitor.

### Media library — 14/14

Two-step wizard (URL → alt text + folder, folder required), add, search, folder filter, edit alt text, copy URL **without a visible failure or error alert**, delete behind a confirmation dialog, and the card count returns to its pre-test value.

### Collection & blog CRUD — 25/25

- Dashboard panels, stats, and quick actions point at real admin routes.
- Course: create with title/label/summary/body per locale, draft/published state, search, edit, publish, delete behind confirmation.
- Blog: 3-step wizard, FR/EN/AR, rich-text introduction, category, draft/publish, generated slug, edit, delete behind confirmation.
- Both suites removed everything they created.

### Settings — 19/19

- General: site identity saves, confirms, reaches the store, and restores.
- SEO: default title and per-route descriptions save.
- Theme: primary colour applies live; radius control present.
- Languages: visitor locales listed, default locale, disable + re-enable, restored afterwards.
- Users: shows the operator account **and states plainly that this demo build is not a real user directory**.
- Email: states up front that **no e-mail is sent** in this demo; settings save locally.
- Reset asks for confirmation first.
- Preview link renders the public home (14 sections, ~9.7k characters) from the console.

### API contract — 21/21

```
GET  /api/content                               200, landing/pages/media/settings/records/blog
     public records contain no drafts            all published (3 published courses)
POST /api/auth/login  {}                        400
POST /api/auth/login  wrong password            401
POST /api/auth/login  operator                  200 + HttpOnly session cookie
GET  /api/auth/session                          200, operator e-mail
GET  /api/auth/session  signed out              401
GET  /api/admin/documents  signed out           401
GET  /api/admin/documents                       200, 9 namespaces
PUT  without session                            401
PUT  wrong content type                         415
PUT  unknown document                           404
PUT  invalid body                               422
PUT  stale revision                             409
PUT  current revision                           200, rev + 1
GET  /api/content after write                   200, identical settings round-trip
POST /api/auth/logout                           204
GET  /api/auth/session after logout             401
GET  unknown route                              404
```

---

## Proof the data is physically in Neon

Read directly with `pg` against `DATABASE_URL_UNPOOLED` after publishing from the console:

```
key                     rev  type    size  updated (UTC)
landing                   9  object     3  2026-11-22T19:31:58Z
pages                     4  object     0  2026-11-22T19:31:58Z
settings                  5  object     5  2026-11-22T19:53:15Z
media                     5  array      4  2026-11-22T19:32:00Z
blog                      5  array      6  2026-11-22T19:32:00Z
records.courses           5  array      3  2026-11-22T19:31:58Z
records.stories           5  array      6  2026-11-22T19:31:59Z
records.team              5  array      3  2026-11-22T19:31:59Z
records.testimonials      5  array      7  2026-11-22T19:32:00Z

operator: admin@omars-hoffnung.demo
sessions: 27 rows (one per console sign-in; expired rows are not pruned yet)
QA string scan: clean — no QA test data in any document
```

`pages` is `{}` on purpose: an empty layout document means "use the registry defaults". The 3 seeded courses are published; the demo learner records (stories, team, testimonials) persist as `draft`, and the public projection filters them out.

Publishing from the console uploads all 9 namespaces in one pass; each publish increments every namespace's revision (observed rev 4 → 5 across suites).

---

## The one real defect found — and fixed

**Symptom.** On Settings → Thème, the browser logged a warning and the colour swatch did not follow the chosen colour. `<input type="color">` only accepts `#rrggbb`; the theme tokens include shorthand and named CSS colours such as `#336`, which the control silently rejects.

**Fix.** `frontend/src/pages/admin/AdminSettingsPage.tsx` now normalises any CSS colour to a 6-digit hex value through a `swatchColor()` helper (expanding shorthand, falling back to a safe default for values it cannot represent) before binding the input. The visible theme still receives the original CSS value.

**Verification.** Settings suite re-run: 0 console warnings from the theme tab; colour still applies live to the console and the public preview.

No other defect was found in the console. The remaining test-side noise was a harness artifact, not an app bug: the first copy field in a metrics section is the numeric value `5.0`, which is identical in every locale, so a locale assertion that compared only that field failed. The assertion now compares every field in the expanded section; the suite is 27/27.

---

## Gates

| Gate | Result |
|---|---|
| `npm run typecheck` | clean |
| `npm test` | 107 passed / 1 skipped, 18 files |
| `npm run build` | green, 2781 modules, built in 31.30 s |
| `impeccable detect` on `AdminSettingsPage.tsx` | exit 0 |

The build prints two advisories, neither fatal: a chunk-size warning for the vendor bundle, and `SITE_URL is not configured; omitted sitemap.xml instead of publishing placeholder URLs` — which is the honest behaviour.

---

## What is still browser-local (honest gaps)

These are known scope decisions, confirmed by the tests rather than hidden:

- **Contact form** submissions are stored in `localStorage` (`oh-demo-submissions`); nothing is delivered by e-mail.
- **Newsletter** sign-ups are likewise local and are not sent to the server.
- **E-mail/SMTP** is not configured; the Settings → E-mail tab says so ("Démo locale : aucun e-mail n'est envoyé.").
- **Media uploads** are resized in the browser and stored in `localStorage` (`oh-media-library`); only image URLs reach the published content. The server schema accepts validated raster data URLs, but the console does not POST the library to `/api/admin/documents/media`.
- **Users** is an honest single-operator view, not a user directory.
- Operator sessions accumulate on every sign-in; there is no session pruning job.
- `neon init` / `neon deploy` were never completed (the CLI was killed by dev-server restarts during setup). The functional equivalent — env vars, migrations, seed, publish — is verified above. There is no `.neon` link file and `neon.ts` stays minimal.

Also intentionally unchanged:

- `/stories` filter pills stay removed.
- Demo records stay `status: 'draft'`.
- Public dark mode stays retired; `swiss-brutalist.css` remains the single public design system.

---

## Reproducing

The suites live in the session temp directory, next to the browser helper:

```
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-sweep.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-actions.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-features.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-media.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-crud.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-settings.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-api-contract.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-neon-state.mjs
C:\Users\Anwar\AppData\Local\Temp\opencode\qa-neon-scan.mjs
```

Browser suites:

```
node C:\Users\Anwar\.claude\skills\browser-automation\browser.mjs http://localhost:5173/ ^
  --script C:\Users\Anwar\AppData\Local\Temp\opencode\qa-admin-sweep.mjs --timeout 120000
```

Node-only checks:

```
node C:\Users\Anwar\AppData\Local\Temp\opencode\qa-api-contract.mjs
node C:\Users\Anwar\AppData\Local\Temp\opencode\qa-neon-state.mjs
node C:\Users\Anwar\AppData\Local\Temp\opencode\qa-neon-scan.mjs
```

They are QA artifacts, not application tests, so they were kept out of the repository. The repo's own `vitest` suite remains the automated regression net.

---

## Addendum — admin grid redesign, Phase 4 (data grids)

**Date:** 25 November 2026
**Target:** `http://localhost:5175` (dev server; API on `:8787`) — the console's tables are browser-local stores, so the grid pass is verifiable without the API, but the API was up for the suites that publish.
**Scope:** the four collection managers (`/admin/courses`, `/stories`, `/team`, `/testimonials`), `/admin/blog`, and the users table inside `/admin/settings?tab=users`.

### What changed

- **One table anatomy for every grid:** identity column takes the remainder; meta, state and actions columns carry role classes with minimum widths and a hairline divider on the action cell. Numeric columns drop the meta floor so their pixels go to the title.
- **Row rhythm:** 56 px collection rows, 64 px blog rows, fixed at every width because titles clamp to one line (collections) and the blog identity flows title + slug through a single 2-line clamp.
- **Sticky header** inside the scrollable sheet with `scope="col"` on every header; explicit `role` attributes keep table semantics after `display` changes below 768.
- **Action hierarchy:** quiet text buttons with a hairline divider at ≥ 1024 (destructive in clay, always behind confirm); one `…` menu below 1024; the destructive action never rests as a visible button in the narrow layouts.
- **Below 768 the table becomes stacked row cards:** header hidden from the a11y tree, `data-label` pairs, a block identity heading, and a full-width 44 px action row — no sideways scrolling.
- **Blog specifics:** neutral hairline chip for the category, tabular read time, inline slug.
- Toolbar: search grows to 420 px, the count chip stays compact.

### Verification

| Check | Result |
|---|---|
| Layout measurements at 1440 / 1024 / 900 / 390 | rows `[56]` and blog `[64]` at every width; identity widest at each one; sticky header holds (0 px drift); divider 1 px |
| Breakpoints | quiet buttons + no menu at ≥ 1024; `…` menu only below 1024; stacked cards + 44 px buttons at 390 |
| RTL (AR) | `dir="rtl"`, table direction flips, `firstCellRightmost: true`, divider on the inline-start edge |
| Overflow matrix | **84/84 clean** (0 horizontal overflow), 0 missing H1 |
| Route sweep | **21/21**, 0 console errors, 0 failed requests |
| `qa-admin-actions` | **27/27** |
| `qa-admin-features` | **16/16** |
| `qa-admin-crud` | **25/25** (row text confirms titles, chips, status and both action labels resolve at 1280) |
| `qa-admin-media` | **14/14** |
| `qa-admin-settings` | **19/19** (users tab renders the reworked table) |
| `qa-admin-rtl` | FR `ltr` → EN `ltr` → AR `rtl` with translated headings |
| Gates | typecheck 0 · tests 107 passed / 1 skipped · build green · `impeccable detect` 0 anti-patterns on the six touched files |

Screenshots reviewed at 1440 / 1024 / 900 / 768 / 390 (collections), 1440 / 1024 / 900 / 390 (blog), 1440 + 390 (users table), and AR at 1440 + 390.

Two defects were found by these checks and fixed before sign-off: the quiet row buttons inherited the shared pill radius, so the hairline divider rendered as a curved arc (fixed by scoping the rules and resetting the radius), and long collection labels stayed `nowrap` in stacked cards, pushing `/admin/testimonials` and `/admin/stories` wider than a 390 px screen (fixed with a wrapping reset for card-mode cells).

---

## Addendum — admin grid redesign, Phase 5 (split views & editor)

**Date:** 25 November 2026
**Target:** `http://localhost:5175` (dev server; API on `:8787`)
**Scope:** `/admin/messages` (inbox + subscribers) and `/admin/pages/:pageId` (the page editor).

### What changed

- **Inbox split:** one column below 1200 px, 7/5 above, with the reading pane sticky only while split. Rows put sender + date first and the subject second; unread keeps its dot, the open message adds a 2 px gold inline-start bar, and the read/unread word became a visually hidden label. Below 768 the inbox is master/detail — the list first, then the opened message with a 40 px `Retour à la liste` control; the fallback row no longer looks selected while the list is alone.
- **Pane actions:** one primary `Répondre` in the header and `Supprimer` inside the `…` menu, still behind the confirm dialog. At 390 the header stacks and the reply button fills the row.
- **One editor note:** the two stacked notices are now a single collapsible `À propos de cet éditeur` note above the toolbar, closed by default.
- **Sticky toolbar:** language rail, search, dirty count and reset pin under the topbar (66 px desktop, 60 px in the collapsed shell, static on phones); the page title scrolls away and sections carry `scroll-margin-top` so they never land under the bar.
- **Section rows:** 56 px at ≥768 — index · title (ellipsised) · counts/edited flag · state chip · quiet `Modifier les champs` (rotating chevron) · Actions menu. The outline button is gone. At 390 the bar reflows to two lines, consistently 110 px, and the group tabs become a horizontal snap rail.
- **Copy grid:** exactly two columns at ≥1024, one below; textareas span both.
- **Type ramp:** the four 10 px labels in the editor CSS moved to the 11 px floor, so the detector now has no advisories on these files.

### Verification

| Check | Result |
|---|---|
| Messages 1440 / 1200 | 7/5 columns (634/453 px), sticky pane, 2 unread dots, 2 px gold bar, reply + menu in header, 0 overflow |
| Messages 900 / 390 | one column + static pane at 900; at 390 list only → row opens 358 px pane with back control → back restores the list; 0 overflow |
| Editor 1440 | 1 notice, note closed, first section at 367 px (above the fold), all bars 56 px, quiet action (no border, 40 px), copy grid 532 + 532 px |
| Sticky toolbar | pins at 66 px after an 800 px scroll; H1 is off-screen; z-index below the topbar |
| Editor 900 / 390 | 56 px bars + one copy column at 900; 110 px bars, static toolbar, snap rail (133 px of travel), one column at 390; 0 overflow |
| RTL (AR) | list on the right, gold bar on the inline-start edge, 0 overflow |
| Overflow matrix | **84/84 clean**, 0 missing H1 (one transient dev-server blip re-ran clean) |
| Route sweep | **21/21**, 0 console errors, 0 failed requests |
| `qa-admin-actions` | **27/27** |
| `qa-admin-features` | **16/16** (honest empty inbox restored before the run) |
| `qa-admin-settings` | **19/19** (preview path intact) |
| `qa-admin-rtl` | FR `ltr` → EN `ltr` → AR `rtl` |
| Gates | typecheck 0 · tests 107 passed / 1 skipped · build green · `impeccable detect` exit 0 |

Screenshots reviewed at 1440 / 1200 / 900 / 390 for messages (list, detail, back) and 1440 / 900 / 390 for the editor, plus AR at 1440.

The three inbox rows used for the layout measurements were seeded into the app's own browser-local store for the run and cleared again afterwards; the repository contains no fabricated messages, and the suites assert the honest empty state.

---

## Addendum — admin grid redesign, Phase 6 (forms & settings)

**Date:** 25 November 2026
**Target:** `http://localhost:5175` (dev server; API on `:8787`)
**Scope:** `/admin/settings` (all seven tabs) and the shared form grid used by the record wizards.

### What changed

- **Fieldsets:** the General tab reads in three named bands — `Identité · Contact · Réseaux` — with 11 px uppercase legends and hairline dividers; addresses, the Maps link and the contact e-mail span the full grid so every band ends cleanly. SEO splits into `Valeurs par défaut` and `Pages du site`, and each route now pairs its title + description (`.admin-form-pair`) instead of stacking four full-width controls. The Theme and Email tabs kept no fieldset — a legend repeating the tab name is duplication.
- **Underline tabs:** `.settings-tabs` becomes an underline bar over the previous pills — 2 px ink rule under the active tab, 42 px (44 px ≤767) targets, one row always (`nowrap` + horizontal snap rail with hidden scrollbars). The language pills elsewhere are unaffected: the rules are scoped to `.admin-shell .settings-tabs button`.
- **Sticky save bar:** General, SEO and Email keep a bar stuck to the bottom of the panel that states the pending work in words — `Modifications non enregistrées.` in deep gold with a dot, `Tout est enregistré sur cet appareil.` in stone. Dirty is computed from the draft vs the store, so it clears the moment a save lands; the button never disables, so the suite's repeated submit still confirms.
- **Wizard parity:** the record wizards share `.admin-form-grid` / `.admin-form-pair`, so fields keep 44 px height, 6 px radius and 16 px gap everywhere.

### Verification

| Check | Result |
|---|---|
| General 1440 | 3 legends (Identité · Contact · Réseaux), grid 522.5 + 522.5 px, paired fields share a top, full-width fields 1061 px = grid width, 0 overflow |
| Tab bar | one row at 1440/1024/900/640/390, 2 px ink underline, radius 0, 44 px targets at 390, 133 px of snap travel, no visible scrollbar |
| Dirty → save | `Modifications non enregistrées.` → submit → `.form-success` + `Tout est enregistré sur cet appareil.` |
| SEO 1440 | 2 legends, 8 route rows, 10 inputs, route pair 522.5 + 522.5 px; sticky bar pins at the viewport bottom after a 1400 px scroll |
| SEO 640 / 390 | route pair collapses to one column (270 px band), tab bar still one row, 0 overflow |
| General 640 / 390 | one column; save bar pins mid-scroll at 390 (bottom = 844 = viewport), 356 px inside the 358 px panel, releases at the panel end; 0 overflow |
| Theme / Email | no duplicated legend, notice-to-form gap 16 px, two columns |
| RTL (AR) | `dir=rtl`, Arabic legend, first tab on the right edge, underline intact, 0 overflow |
| Overflow matrix | **84/84 clean**, 0 missing H1 |
| Route sweep | **21/21**, 0 console errors, 0 failed requests |
| `qa-admin-settings` | **19/19** |
| `qa-admin-features` | **16/16** |
| `qa-admin-actions` | **27/27** |
| `qa-admin-rtl` | FR `ltr` → EN `ltr` → AR `rtl` |
| Gates | typecheck 0 · tests 107 passed / 1 skipped · build green · `impeccable detect` exit 0 |

Screenshots reviewed at 1440 / 1024 / 900 / 640 / 390 (General + SEO), 1440 (Theme, Email, Thème AR) and a scrolled SEO at 1440 to read the pinned save bar.

No demo data was fabricated: the only writes were the settings QA values the suites themselves save and restore.

---

## Addendum — admin grid redesign, Phase 7 (polish & proof)

**Date:** 25 November 2026
**Target:** `http://localhost:5175` (dev server; API on `:8787`)
**Scope:** the whole console pass — RTL, 44 px touch targets, keyboard, then a full re-run of every check.

### RTL

21 routes in AR at 1440 and 390: `dir=rtl` on every page, the rail on the right at 1440 (1176 px left edge over a 264 px rail) and full width at 390, no horizontal overflow on any route, every page resolves one `main h1`, and the active rail item's gold inline-start rule flips with the direction.

### Touch targets (390 px)

Every visible control on 21 routes, plus the settings Languages tab, both record wizards and the fully expanded page editor, was measured against a 44 px floor. Eleven groups came up short and now pass in one `@media (max-width: 767px)` block:

| Control | Before | After |
|---|---|---|
| Toolbar search input (the input's own hit area, not the pill's chrome) | 22 px | input fills the pill; both 44 px |
| Content-language pills (page editor) | 36 px | 44 px |
| Group tabs and sub-group tabs | 34 px | 44 px |
| Group prev/next nav | 30 px | 44 px |
| Row-menu items | 36 px | 44 px |
| Standalone action links: card "Ouvrir la page", detail header "Publier dans les paramètres", empty-state and pending-panel links | 19–29 px | 44 px |
| Toolbar primary button, section-bar Actions / `Modifier les champs`, messages back control | 36–40 px | 44 px |
| Wizard close | 40 × 40 px | 44 × 44 px |
| Wizard step buttons and footer buttons | 40 / 36 px | 44 px |
| Settings tab bar ("SEO" was 42 px wide) | 42 px min | padding raised; smallest tab 46 px |
| Language checkbox labels (the label is the target) | 18 px | label 44 px |

Two exemptions are measured rather than assumed: the Pages card's edit link is 22 px but its `::after` stretches over a 255–277 px card, and a language checkbox is 18 px inside a 44 px label. Inline links inside a sentence stay sentence-sized by definition.

### Keyboard

Two defects were found and fixed:

1. **Confirm dialog left focus on `<body>`.** The native `<dialog>` restores focus to the element that had it before it opened — the row-menu item, which is then closed — so focus fell to the body. `AdminRowMenu` now focuses its own summary before running the item, and focus lands on the `…` trigger again (`visible: true`).
2. **Group tablist left focus behind.** `onGroupKeys` focused the next tab *before* selecting it, and the selection handler's first act is to blur the active element, so the focus was wiped. Selection now runs first: ArrowRight moves to "Diapositive 2", `End` moves to "Avancé", and focus follows both.

Verified unchanged: shell tab order (no trap, seven distinct targets across 14 steps), the 2 px gold focus ring, Enter/Escape on the row menu, Enter toggling a section with the label flipping to `Fermer les champs`, and the four dashboard tiles.

### Final re-run (after the fixes)

| Check | Result |
|---|---|
| `qa-admin-actions` | **27/27** |
| `qa-admin-crud` | **25/25** |
| `qa-admin-media` | **14/14** |
| `qa-admin-features` | **16/16** |
| `qa-admin-settings` | **19/19** |
| `qa-admin-rtl` | FR `ltr` → EN `ltr` → AR `rtl` |
| Route sweep | **21/21**, 0 console errors, 0 failed requests |
| Overflow matrix | **84/84** clean, 0 missing H1 |
| Touch audit | 0 undersized controls other than the two stated exemptions |
| Gates | typecheck 0 · tests **107 passed / 1 skipped** · build green · `impeccable detect` exit 0 on 7 changed files |

One matrix run reported four `ERR_BLOCKED_BY_ORB` requests for `https://example.com/qa-image.jpg`: a QA image left in the browser-local media library by an earlier suite. The stored library was dropped back to the app's own seeded four entries and the matrix re-ran with 0 failed requests; no fabricated media art lives in the repository.

Nothing was committed or pushed.

---

## Addendum — agent-browser walkthrough, and two honesty fixes (26 November 2026)

**Tooling.** `npx skills add vercel-labs/agent-browser` installed the skill (`.agents/skills/agent-browser/`), and `npm i -g agent-browser` + `agent-browser install` brought the CLI **0.44.0** and **Chrome 158**. The earlier Playwright harness (`~/.claude/skills/browser-automation/browser.mjs`) was emptied by an environment reset in this session, so the Phase 7 suites could **not** be re-run; the surfaces touched below were re-verified with agent-browser instead, and the suite numbers in the Phase 7 addendum above remain the last full run.

### Sweep (agent-browser, 1440 × 900)

21 routes, one by one: every route resolves a single `main h1`, `dir=ltr`, **0 px horizontal overflow**, **0 page errors**, **0 console errors or warnings** (only Vite/React/i18next info lines). Same sweep at **390 × 844** in Arabic: `dir=rtl` on all seven routes checked, 0 overflow, and **0 controls under 40 px**.

### Flows driven by hand in the browser

| Flow | What was observed |
|---|---|
| Page editor | Edit a field → `Modifié` flag + `1 champ(s) modifié(s)` + status flips to `Modifications non publiées`; revert → flag, count and status all return |
| Courses CRUD | *Ajouter* wizard → new row (3 → 4 rows) as a draft; edit changes the title in place; *Supprimer* asks `Supprimer cet élément ?` first; after confirming, back to the 3 seeded rows |
| Settings | Site name → sticky bar says `Modifications non enregistrées.` → *Enregistrer* → toast `Réglages enregistrés sur cet appareil.` and the store carries the value; the original name was restored and saved again |
| Media | 4 seeded cards; typing in the search filters the grid and the counter follows |
| Messages | Honest empty states only: `Aucun message pour le moment.` / `Aucun abonné pour le moment.` |
| Console language | Settings → Langues → *Langue de la console* = العربية flips the whole console to `dir=rtl`, Arabic nav and tabs, 0 overflow; switched back to Français afterwards |

### Two defects found — and fixed

1. **The publish status kept claiming unpublished changes after the last change was undone.** Reverting a field cleared the override and the on-page count (`0 champ(s) modifié(s)`) but the header still said `Modifications non publiées`: `landingContent` set `dirty: true` on every edit and never lowered it when the last override disappeared. The console was therefore claiming work that no longer existed. `dirty` is now derived from the override map in `setField`, `clearField` and `clearPaths` (`frontend/src/store/landingContent.ts`), and a new unit test in `tests/landingContent.test.ts` asserts the flag drops for a blank commit, a field reset and a path reset. Measured after the fix: edit → `dirty: true`; revert → `dirty: false`, status back to `Publié`.
2. **A filtered media library claimed to be empty.** Searching for something that matched nothing showed *Aucune image. Ajoutez la première.* — inviting the operator to upload an image that already existed. The library now distinguishes the two states: *Aucune image. Ajoutez la première.* only when the library is empty, *Aucune image ne correspond à ce filtre.* when a search or folder filter hides what is there (FR/EN/AR strings in `adminCopy.ts`).

### Gates after the fixes

| Check | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm test` | **108 passed / 1 skipped** (one new test) |
| `npm run build` | green |
| `impeccable detect` (3 changed files) | exit 0 |
| agent-browser sweep | 21/21 routes, 0 errors, 0 overflow |

Nothing was committed or pushed.

---

## Addendum — the login page stopped advertising a password the database rejects (26 November 2026)

**Symptom.** Signing in at `http://localhost:5173/admin/login` produced `POST /api/auth/login 401 (Unauthorized)` — four times, once per submit.

**Cause.** The page prefilled and published a *demo* credential (`admin@omars-hoffnung.demo` / `hoffnung-demo`) whenever `VITE_DEMO_ADMIN=true`, which is the case in every local env file. That password belongs to the **local demo gate**, which only exists for a machine with **no database**. With the API and Neon reachable, the server-side operator account has its own password, so the prefilled credentials are simply wrong:

| Attempt | `POST /api/auth/login` |
|---|---|
| `hoffnung-demo` (the credential the page advertised) | **401** `Identifiants incorrects.` |
| the operator password created by `npm run db:operator` | **200** + session cookie |

The demo fallback could not rescue it either: it only runs when the API is *unreachable* (`signIn` returns `offline`), and a reachable API that rejects the password answers `invalid`. So the console offered a credential that could never work in the setup it was being used in.

**Fix.** The login page now probes the API before it offers anything (`apiState()` in `contentClient.ts`, a `GET /api/content`):

- API answers **200** → the page shows **« Serveur connecté — connectez-vous avec le compte opérateur. »** and **hides the demo block**, with nothing prefilled.
- API answers **503** (no `DATABASE_URL`) or cannot be reached → the demo block, its notice and the prefilled credentials come back, because that is the only situation the local gate exists for.

The probe is skipped entirely in production builds (`isDemoAdminEnabled` is false there).

**Verified in the browser** (agent-browser, `http://localhost:5173`): server line present, demo block absent, fields empty; wrong password → `Identifiants incorrects.`; operator password → `/admin` with the **Session serveur** badge. Unit test added for the three probe outcomes (200 → `server`, 503 → `demo`, network error → `demo`).

Gates: typecheck exit 0, tests **109 passed / 1 skipped**, production build green, `impeccable detect` exit 0 on the four changed files.

---

## Addendum — local mode with an admin seeder (26 November 2026)

**What was asked:** the console also has to be workable locally, with the admin account seeded **and the password the developer chooses** — not a second, different credential.

**What was built.**

| Piece | Where | What it does |
|---|---|---|
| File-backed store | `backend/server/localStore.ts` | The database's contract written to one JSON file: per-document revisions (and the conflicts they cause), scrypt-hashed operator password, session cookies that only ever store a hash |
| Local seeder | `backend/server/entries/seedLocal.ts` | `npm run db:seed:local` writes the authored content **and** the operator account; `npm run db:operator:local` seeds only the operator |
| Runtime | `backend/server/runtime.ts` | With no `DATABASE_URL`, the API serves the local file; `LOCAL_CONTENT_STORE=true` forces it even when a database URL is configured |
| Dev banner | `backend/server/entries/dev.ts` | Says which store is answering: `database: configured` / `database: local file store — <path>` / `database: MISSING — requests answer 503` |

**Password policy.** `OPERATOR_PASSWORD` (≥14 characters) is read from the environment — never stored in the repository. It now lives in `.env.local` (git-ignored), which both seeders read automatically, so the Neon account and the local account are **the same e-mail and the same password**. With no password in the environment the seeder **generates one and prints it once**, because a password has no place in a repo but should not have to be invented by hand. `OPERATOR_EMAIL` defaults to `admin@omars-hoffnung.demo`. The earlier copy of the password in `neon-setup-report.md` was replaced with a pointer to `.env.local`.

**Verified in the browser** (agent-browser, `http://localhost:5173`, API in local mode):

- `GET /api/content` → **200**, 21 KB of seeded content from the file store
- `POST /api/auth/login` with the seeded password → **200** + session cookie; with a wrong password → **401**
- The login page showed *Serveur connecté — connectez-vous avec le compte opérateur.*, the demo block stayed hidden, and the same e-mail/password that work on Neon logged in locally → `/admin` with the **Session serveur** badge and 4 dashboard stats
- **Publication → Publier les modifications** → *Contenu publié sur le serveur.*, and the local file moved to `rev 2` per namespace with `pages` and `settings` added — writes work locally, not just reads
- After switching the API back to Neon, `GET /api/content` answers **200** again from the database

**Tests.** `tests/localStore.test.ts` (9 cases): an empty store until it is seeded, revisions and stale-write conflicts, the seeder and a running server agreeing on one file, a hashed password with sessions that survive a reopen, password rotation dropping the sessions it was leaked with, the runtime answering **503** until the file exists, and the local store serving even when a `DATABASE_URL` is set.

Gates: typecheck exit 0, tests **116 passed / 1 skipped** (19 files), production build green, `impeccable detect` exit 0 on the five changed backend files. The local state file (`backend/.local/state.json`) is git-ignored.

### Password rotation (same day)

The operator's password was changed to a fresh random value (24 characters, no
ambiguous symbols) to give the developer a clean credential for local testing.
Neither seeder could do that before, so rotation was added as an explicit,
separate act:

| Piece | Where | What it does |
|---|---|---|
| `setOperatorPassword` | `backend/server/auth.ts` (interface), `backend/server/localStore.ts` (file store) | Replaces the stored hash and **deletes that operator's sessions** — a leaked session must not survive the password it was leaked with |
| `--rotate` flag | `backend/server/entries/createOperator.ts`, `backend/server/entries/seedLocal.ts` | `npm run db:operator:rotate` (Neon) and `npm run db:operator:local:rotate` (file store) |
| Without the flag | both entries | An existing operator is left **alone** — a typo in `OPERATOR_PASSWORD` must never lock the school out of its own console |

**Verified:** the new password logs in on **Neon (200)** and on the **local file
store (200)**; the previous password is rejected on both (**401**). In the
browser the login page accepted the new password and landed on `/admin` with the
**Session serveur** badge. The value itself is not written into any tracked
file — it lives in `.env.local` (git-ignored), which both seeders read.

Gates after the rotation: typecheck exit 0, tests **118 passed / 1 skipped**
(19 files), production build green, `impeccable detect` exit 0 on the five
changed files.

---

## Working-tree note

Nothing was committed or pushed. All application changes remain uncommitted, including the `swatchColor` fix in `AdminSettingsPage.tsx` and the Neon wiring from the previous step. `.env.local` is git-ignored and holds the Neon URLs.
