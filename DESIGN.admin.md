# Axiora Console — Style Reference
> the visitor site's contract, in a colder room — ink on paper, one gold, hairline sheets, dense by design

**Theme:** light (fixed)

The admin is the same design system as the public site — Satoshi, `#0a0a0a` ink, graphite ramp, hairline sheets, gold as the only chromatic voice — retuned for a workspace someone lives in for hours. It is documented separately because the *density* differs, not the palette.

Implementation lives in `src/styles/admin.css` (1597 L), scoped to `.admin-shell` and `.admin-login-page`. The public system stays in `swiss-brutalist.css`. Nothing in the console uses `.sw-*` classes; the two surfaces share only the `:root` base layer in `globals.css`.

## Language: two keys, deliberately separate

The console has its own language: it starts in **French** on first run regardless of the visitor site's language, and a change made in **Settings → Langues → Langue de la console** is stored in `oh-admin-language` and kept from then on. The visitor site keeps `oh-language`. Nothing in the admin chrome switches language any more — the FR/EN/AR pills are gone from the topbar, because that control changed both sites at once.

- `AdminRouteShell` sets `documentElement.lang` and `dir` from the console locale and **never writes `oh-language`**. `SiteLayout` owns the site key.
- Every admin surface reads `useAdminLocaleValue()` instead of `i18n.language` — copy, `getPhase4Content` labels, and `Intl` date formatting. Settings is the one file that still needs `useTranslation`, for translated route headings, and it calls `t(key, { lng: locale })` so those follow the console rather than the site.
- The console choice is offered in all three languages regardless of which are enabled for visitors: it is the operator's own setting, not something the public can see. Each option is written in its own script — *Français / English / العربية* — so someone lost in a language they cannot read can still leave it.
- The FR/EN/AR tabs **inside** the record wizard are not a language switch. They choose which language of a course or article is being edited, and they stay.
- First run inherits the site language, so the split changes nothing underneath an existing browser.

## How the theme is wired — read this before editing

1. **Token names are frozen.** Every rule in the console resolves through `--oa-*`. Six of those names (`--oa-sage`, `--oa-hairline`, `--oa-stone`, `--oa-surface`, `--oa-ink`, `--oa-silver`) are read from **JS inline styles** in `AdminDashboardPage.tsx` for the recharts area fill, so renaming one greys the chart with no console error. Re-point values; do not rename. (`--oa-blue` → `--oa-accent` was the one exception, made because the console has no blue any more and it has zero JS exposure.)
2. **Ancestry carries the theme.** ~70 rules are `.admin-shell …` descendants, including the shared `.button`, `.icon-button`, `.brand-mark`, `.language-switch` and `.checkbox-label` overrides. `Modal` is an in-place native `<dialog>`, not a portal, so it inherits its tokens from the DOM tree. Flattening the shell or portaling the dialog silently reverts admin to the base theme.
3. **The bridge is load-bearing beyond admin.css.** `--color-bg/-surface/-ink/-muted/-line/--shadow-soft` are re-declared on the scopes, and `ui.css`, `ui-dialog.css` and `rich-text.css` consume *only* `--color-*`. That is what themes `Modal`, `.ui-input`, `.ui-button` and the Tiptap editor. Editing the bridge restyles five routes at once.
4. **The Theme tab is live.** `--color-primary`, `--color-primary-strong`, `--color-accent`, `--radius-card` and `--radius-button` are deliberately **not** shadowed by the bridge: they inherit from `:root`, which `applyThemeSettings` writes. `--oa-accent` is `var(--color-primary)`, so the tab repaints the console and the design-system gold is the default. Consequence: an operator can pick an accent that fails AA. The gold `#8a6508` is 5.3:1 on white; anything lighter than that is a contrast failure the tab will happily create.

## Tokens — Colors

| Name | Value | Role |
|------|-------|------|
| Canvas | `#f7f7f6` | graphite-1 rail and page ground |
| Surface | `#ffffff` | sheets, fields, modal panels |
| Sunk | `#efefed` | image wells, hover fills, active row |
| Silver | `#c9c9c5` | selected borders, brand ring |
| Hairline | `#e2e2df` | the 1 px divider on every panel, rail, row and field |
| Ink | `#0a0a0a` | headings, body, active tab fill |
| Stone | `#5c5c58` | secondary text — 6.7:1 on white |
| Mute | `#8b8b86` | icon strokes only, never text |
| Accent | `var(--color-primary)` → `#8a6508` | text, links, focus, active state — 5.3:1 |
| Accent strong | `var(--color-primary-strong)` → `#6d4f06` | 7.6:1, for the 11 px uppercase labels |
| Gold | `#d4af37` | decorative metal: rules, dots, borders — never text on paper |
| Gold line | `rgba(212,175,55,.4)` | gold hairline on paper |
| Gold paper | `#f6f3ea` | honesty notices, published-state ground |
| Forest | `#2a2410` | ink on gold paper — 13:1 |
| Fill | `#a8801c` | `--oa-sage`/`--oa-ochre`: status fills, gold button hover — 5.4:1 under ink, never text on paper |
| Clay / Espresso | `#6b443d` / `#39221e` | destructive only. Gold never means danger |
| Error / Error ink | `#a32c12` / `#7a2a11` | validation — 7.2:1 (the previous red was 4.3:1 and failed) |

**The two golds rule applies here too:** bright gold is ornament or reversed-on-ink; anything you read is deep gold.

## Tokens — Typography

One family, `Satoshi` with the `Noto Sans Arabic` fallback, for display and interface alike. Fraunces and Inter are gone from the payload.

| Size | Use |
|------|-----|
| 11 px / 600 / 0.12em uppercase | labels, table headers, the mode label — the floor |
| 12–13 px | metadata, subtitles, status stamps |
| 14 px | the workspace default: nav, table cells, body |
| 16 px | inputs, buttons, form labels, editor prose |
| 20 px | page titles (`AdminPageHeader`) |
| 24 px | section titles inside panels |

**Density exception:** the public site mandates a 16 px body minimum. The console runs 14 px for data and 16 px for controls — a CMS at 16 px tables loses roughly a third of its rows per screen, and the operator reads the same list all day. This is deliberate, scoped to `.admin-shell`, and the only place the two surfaces disagree.

No half-pixel sizes. `font-variant-numeric: tabular-nums` on `.admin-table` — every count there is a number someone compares. Arabic drops all tracking (`html[lang^='ar'] … { letter-spacing: 0 }`); Blink serialises that computed value as `normal`, not `0px`.

## Tokens — Shape, Elevation, Motion

Radii 8 / 6 / 4 px, plus the pill for actions and the language switch. Shadows are the two public steps — `shadow.1` at rest, `shadow.2` for overlays; the old 32/64 px spreads are gone. Motion is the shared token set: 150 ms press, 180–200 ms hover and colour, 300 ms disclosure. `prefers-reduced-motion` collapses every transition through the global kill switch in `globals.css`.

**No scroll world in the console.** No spine, no scrubbed reveals, no pinned stages. The conductor, Lenis and the footer payoff mount in the site shell, which admin does not use — deliberately: a progress rail in a CMS is decoration, and a paragraph that fades in while an operator edits it is an obstacle.

## Components

- **Shell & rail** — 264 px paper rail, hairline divider on the content column, sticky at full height. Nav items are 42 px, 6 px radius, stone text; the active route gets ink text, a white sheet, and a **2 px gold start bar**. The bar replaced a trailing dot because the mobile rail hid the dot, leaving colour alone to say where you are.
- **Topbar** — sticky, `rgba(247,247,246,.86)` with `blur(12px) saturate(1.3)`. Solid-frosted rather than transparent-then-frosted: the console has no hero to float over. Wraps to two rows under 900 px; the mode label hides there.
- **Buttons** — ink fill with white text, hovering to gold fill with ink text; outline buttons are a gold hairline with deep-gold text. Min-height 41 px, 40 px for compact and icon controls.
- **Fields** — 44 px tall, 1 px hairline, 6 px radius, focus ring `0 0 0 3px rgba(212,175,55,.22)` plus a deep-gold border.
- **Tables** — hairline row rules, uppercase 11 px headers, `tr:last-child td` loses its bottom border, hover fills `--oa-sunk`.
  - Column roles: `.col-identity` takes the remainder, `.col-meta` keeps a 150 px floor, `.col-state` 96 px, `.col-actions` is intrinsic with a 1 px inline-start divider, `.col-num` drops the floor for numbers.
  - Rows are 56 px (64 px on the blog table, which reserves a two-line identity). Titles clamp to one line with an ellipsis; the blog flows title + slug through one 2-line `.admin-table-clamp` so a long title cannot grow the row.
  - The header is sticky inside `.admin-table-wrap` (`max-height: min(64vh, 720px)`), draws its rule as an inset shadow (collapsed borders do not move with a sticky cell), wraps to two lines at 11 px, and carries `scope="col"` plus explicit `role` attributes so semantics survive the stacked layout.
  - Actions: two quiet text buttons separated by a hairline at ≥ 1024 px (destructive in clay, behind confirm); one `…` menu below 1024; below 768 the table becomes stacked row cards — `thead` hidden, `data-label` pairs, a block identity heading, and a full-width 44 px action row with no sideways scrolling.
- **Status stamps** — ink on gold paper for live states, clay/espresso for destructive. They are labels, not badges with glow.
- **Messages** — the inbox is a 7/5 split at ≥1200 px and one column below; the reading pane sticks only once the split exists. A row carries sender + date on the first line and the subject under it, a dot when unread, and a 2 px gold inline-start bar when open. The pane's header holds one primary `Répondre` and a `…` menu for the destructive action. Below 768 the surface is master/detail: the list first, then the opened message with a back control.
- **Dashboard** — the chart's colours come from CSS tokens read in JS. Change a value, never a name.
- **Modal** — in-place `<dialog>`, so it inherits the console's tokens by ancestry; Escape and backdrop click both close it. Used for destructive confirmations only.
- **Wizard dialog** — `AdminWizardDialog.tsx` is how every record is created or edited. Header: icon tile, title, one-line instruction, circular close. Then a numbered step rail, then one step's fields, then a footer of Annuler / Retour / Suivant / Enregistrer. Steps are real domains, never padding: collections get Texte · Image et publication; blog gets Texte · Contenu · Publication; media gets Image · Classement.
  - The rail is **navigation, not a gate**. Every step is a button and Suivant never blocks. A step turns clay with a `!` only when it holds something that will actually stop the save, so the mark is a promise about Enregistrer, not a judgement about completeness.
  - The form wraps the body **and** the footer. That is deliberate: if "Suivant" and "Enregistrer" share one DOM node, React swaps the attributes in place and the browser runs the click's default action *after* the node has become a submit — so advancing a step silently saved the record. Distinct `key`s plus a real `<form>` ancestor prevent it.
  - Validation is app-level, never native. Forms carry `noValidate`; the console renders its own `.field-error` and footer note. A malformed image link or a `data:` URI is refused with an explanation, and an out-of-range rating is clamped rather than dropped — the clamp in `AdminCollectionPage` was unreachable while native validation blocked the submit.
  - Inside the dialog: focus moves to the step title on change so screen readers announce the new step; Escape closes and cancels; the body scrolls while the header, rail and footer stay put.
- **Pages screens** — `/admin/pages` lists every registered page (plus the shared chrome) with its edited-field and hidden-section counts. `/admin/pages/:pageId` is the editor for one page: content-language pills, a field search, and one row per section in the page's **resolved display order**. The field editor is the shared `CopyField` (`src/components/admin/CopyField.tsx`), so text, textarea, select and image fields behave the same on every route. Overrides stay sparse, blank means revert, edited fields keep their gold-paper flag and authored hint, and images still come from `AdminMediaPicker`.
  - **Composition is per page, not per language.** ↑/↓, hide and the two resets live in one labelled **Actions** menu per section; pinned/required sections show a visible reason and no toggle. Copy and composition have separate confirmed resets, announced through `aria-live`. No CSS `order:` is used: the DOM order shown here is the order visitors get.
  - **One primary action per screen.** The list offers one `Edit page` per card; the detail header's only button is `Open page`, with a publish *status chip* and a quiet link to Settings → Publication. A demo session never claims to be published.
  - **Grouped fields.** An expanded section uses a real tablist of path-derived groups (slides, levels, cohorts, questions, etc.), with prev/next navigation and 5–10 fields per panel. Group ids come from registry paths, never from live values, and active tabs are scoped to one page+section.
  - **The section row is 56 px:** index · title · field count (with the edited flag) · state chip · one quiet `Edit fields` action · Actions menu. On phones it reflows to two lines — title + Actions, then counts + state + the edit action — and the group tabs become a horizontal snap rail.
  - **The toolbar sticks** under the topbar (66 px desktop, 60 px once the shell collapses; static on phones) carrying the language pills, search, dirty count and page reset, while the page title scrolls away. One collapsible context note above it replaces the two former notices.
  - **Copy grid:** two fields per row at ≥1024 px, one below; textareas still span the full width.
  - **Preview** opens the real route with `?preview=1` in a new tab, which keeps this browser's unpublished working copy. It follows the site's language, not the editor pills; the page says so. Pages with no directly openable route (chrome, 404, articles) get an explanation instead of a fake link.
  - Labels for page names and section ids live in `copy.pages.*` in FR/EN/AR; a parity test fails when a new registry id arrives without translations.
  - **Overrides, never copies.** The store keeps `{ [locale]: { [path]: value } }` and only for fields somebody actually changed. `landingResolver.ts` lays those over `landingCopy.ts` / `content.ts` / `phase4.ts` through a transparent proxy, so the public pages still read `l.home.showcaseTitle` and an untouched path costs nothing. A typo in a path is caught by `tests/landingContent.test.ts`, which asserts every declared path names a real authored slot in all three languages.
  - **Empty means revert.** Committing a blank field deletes the override instead of storing it, so no operator can publish an empty heading, and every field has a *Texte d'origine* hint plus a one-click reset. Sections reset on their own; nothing resets site-wide by accident.
  - **The publish chip follows the working copy, not the edit history.** The header says `Modifications non publiées` only while an override actually exists: `dirty` is derived from the override map, so reverting the last field clears the claim. A console that keeps saying "unpublished changes" after the last change was undone is lying about the working copy.
  - **Edited state is the only decoration.** An edited field gets gold paper, a MODIFIÉ flag and the authored text underneath. Unedited fields stay plain paper, so the page says at a glance what has been touched.
  - **Images come from the media library.** Image fields carry a preview, a link input and a *Choose from the media library* button. The picker can now **upload a new image** directly: PNG/JPEG/WebP files are downscaled in the browser to a bounded data URL, saved to the library, and applied to the field in one step. SVG and oversized files are refused. Technical fields sit in the final Advanced tab of each section.
  - Structure stays in code: how many cards a section renders and where a button links are not editable, except the hero's two CTA targets, which pick between `/courses` and `/contact`.
- **Settings form** — the tab bar is an underline rail: no pill chrome, a 2 px ink rule under the active tab, one row always (it scrolls with snap instead of wrapping), 44 px targets on phones. General groups its fields into `Identité · Contact · Réseaux` fieldsets with 11 px legends and hairline dividers; SEO splits into `Valeurs par défaut` and `Pages du site`, each page pairing title + description from 641 px up. Long tabs keep a save bar stuck to the bottom of the panel that states the pending work in words (`Modifications non enregistrées` / `Tout est enregistré sur cet appareil`) — the button stays enabled, so a no-op save still confirms. The record wizards share `.admin-form-grid` and `.admin-form-pair`, so fields keep the same 44 px height, 6 px radius and 16 px gap everywhere.
- **Publishing** — Settings → Publication is the only place the console admits what it is connected to. It probes the session on entry and says so in one line: server connected, signed out of the server, or unreachable. Three actions, no automation: publish, load the server version, re-check. The result of the last operation is announced in an `aria-live` line, and a refused publish says what to do next rather than failing quietly. The panel also states, in the interface, that the inbox and subscriber list are never uploaded.
- **Login** — outside the shell but inside the same token scope; the honesty notice ("local demo, not secured for production") stays in the layout, never a banner. It appears only when the demo path is actually available: the page probes `/api/content` first, and when the API answers 200 it shows **Serveur connecté — connectez-vous avec le compte opérateur** and hides the bundled demo credentials, because the database's operator account has its own password and the demo one would only earn a 401. The demo block (with its prefilled credentials) comes back only when the API cannot answer or answers 503 for a missing database — the one situation the local gate exists for.
- **Theme tab** — its colour swatches fall back to the design-system gold they stand for, and its intro says the settings apply to the public pages *and* this console.
- **Touch targets** — below 768 px every control clears 44 px, in one `.admin-shell` block at the end of `admin.css` rather than per screen. Two exemptions are measured, not assumed: a Pages card's edit link is 22 px but its `::after` stretches over the whole card (255–277 px), and a language checkbox is 18 px inside a 44 px label. Inline links inside a sentence stay sentence-sized by definition.
- **Keyboard** — the row menu is a disclosure: Enter opens, Escape closes and returns focus to its trigger. When an item opens a dialog, `AdminRowMenu` hands focus to the summary first, because a native `<dialog>` restores focus to whatever had it before it opened — and the dialog survives the menu item, not the other way round. The page editor's group tabs are a real tablist: arrows, Home and End move selection and focus together, which is why `onGroupKeys` selects before focusing (selection's first act is to blur the active element). The focus ring is the console's own 2 px gold outline on every control; `<dialog>` handles the wizard and confirm traps.
- **Empty is not the same as no match** — a filtered list says so. The media library shows *No images yet. Add the first one.* only when the library really is empty, and *No images match this filter.* when a search or folder filter hides what is there. Telling an operator to upload an image that already exists is the same dishonesty as a false publish status, so the two sentences are separate strings in all three languages.

## Invariants a re-skin must not break

Structural selectors the markup depends on: `.admin-stats .admin-stat:nth-child(2|3|4)`, `.admin-table tbody tr:last-child td`, `.seo-route-row + .seo-route-row`, `.admin-activity + .admin-activity`, `.admin-message-row:last-child`, `.admin-login-card form > label:not(.checkbox-label)`, `.admin-pages-card`, `.admin-pages-section`, `.admin-copy-field`, `.admin-copy-image`, `.settings-tabs button`, `.admin-fieldset > legend`. Attribute hooks: `[aria-pressed]`, `[aria-invalid]`, `[aria-expanded]`, `input[type='color']`, `:focus-visible`.

Behaviour is off-limits to a visual pass: the RHF + Zod login, the publish gate that requires a title and a description, the slug collision check, the DOMPurify emptiness check, the five persisted content stores (`oh-admin-content` v5, `oh-landing-content` v1, `oh-media-library` v2, `oh-site-settings` v4, `oh-page-layout` v1, plus local submissions) and their sanitising migrations, and the server contract behind them (`server/documents.ts` validates every write; `projectPublic` decides what an anonymous visitor may read). Changing what the console *saves* is a behaviour change, not a restyle.

`/admin/content` is gone. It edited three hero fields on slide one and its `heroOverrides` block left `oh-admin-content` with it; `oh-landing-content` seeds those same edits into `hero.0.*` on first run so nobody loses work.

`globals.css` used to hold a second copy of the shell geometry; it is gone, and admin.css is the only source. The dead pre-Axiora public rules still in `globals.css` (`.site-header`, `.main-nav`, `.trust-strip`, `.foundation-preview`, `.page-placeholder`, `.level-list`) are unreferenced and awaiting their own cleanup.
