# Axiora Console — Style Reference
> the visitor site's contract, in a colder room — ink on paper, one gold, hairline sheets, dense by design

**Theme:** light (fixed)

The admin is the same design system as the public site — Satoshi, `#0a0a0a` ink, graphite ramp, hairline sheets, gold as the only chromatic voice — retuned for a workspace someone lives in for hours. It is documented separately because the *density* differs, not the palette.

Implementation lives in `src/styles/admin.css` (1597 L), scoped to `.admin-shell` and `.admin-login-page`. The public system stays in `swiss-brutalist.css`. Nothing in the console uses `.sw-*` classes; the two surfaces share only the `:root` base layer in `globals.css`.

## Language: two keys, deliberately separate

The console has its own language, chosen once in **Settings → Langues → Langue de la console** and stored in `oh-admin-language`. The visitor site keeps `oh-language`. Nothing in the admin chrome switches language any more — the FR/EN/AR pills are gone from the topbar, because that control changed both sites at once.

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
- **Status stamps** — ink on gold paper for live states, clay/espresso for destructive. They are labels, not badges with glow.
- **Dashboard** — the chart's colours come from CSS tokens read in JS. Change a value, never a name.
- **Modal** — in-place `<dialog>`, so it inherits the console's tokens by ancestry; Escape and backdrop click both close it. Used for destructive confirmations only.
- **Wizard dialog** — `AdminWizardDialog.tsx` is how every record is created or edited. Header: icon tile, title, one-line instruction, circular close. Then a numbered step rail, then one step's fields, then a footer of Annuler / Retour / Suivant / Enregistrer. Steps are real domains, never padding: collections get Texte · Image et publication; blog gets Texte · Contenu · Publication; media gets Image · Classement.
  - The rail is **navigation, not a gate**. Every step is a button and Suivant never blocks. A step turns clay with a `!` only when it holds something that will actually stop the save, so the mark is a promise about Enregistrer, not a judgement about completeness.
  - The form wraps the body **and** the footer. That is deliberate: if "Suivant" and "Enregistrer" share one DOM node, React swaps the attributes in place and the browser runs the click's default action *after* the node has become a submit — so advancing a step silently saved the record. Distinct `key`s plus a real `<form>` ancestor prevent it.
  - Validation is app-level, never native. Forms carry `noValidate`; the console renders its own `.field-error` and footer note. A malformed image link or a `data:` URI is refused with an explanation, and an out-of-range rating is clamped rather than dropped — the clamp in `AdminCollectionPage` was unreachable while native validation blocked the submit.
  - Inside the dialog: focus moves to the step title on change so screen readers announce the new step; Escape closes and cancels; the body scrolls while the header, rail and footer stay put.
- **Landing content editor** — `/admin/landing` (`AdminLandingPage.tsx`) is the whole home page, field by field. It renders `landingRegistry.ts`: 14 sections in landing order, ~215 declared paths, each with a role label, an input kind and a max length. Nothing about it is hand-wired per field, so adding a slot means adding one registry line.
  - **Overrides, never copies.** The store keeps `{ [locale]: { [path]: value } }` and only for fields somebody actually changed. `landingResolver.ts` lays those over `landingCopy.ts` / `content.ts` / `phase4.ts` through a transparent proxy, so the public pages still read `l.home.showcaseTitle` and an untouched path costs nothing. A typo in a path is caught by `tests/landingContent.test.ts`, which asserts every declared path names a real authored slot in all three languages.
  - **Empty means revert.** Committing a blank field deletes the override instead of storing it, so no operator can publish an empty heading, and every field has a *Texte d'origine* hint plus a one-click reset. Sections reset on their own; nothing resets site-wide by accident.
  - **Edited state is the only decoration.** An edited field gets gold paper, a MODIFIÉ flag and the authored text underneath. Unedited fields stay plain paper, so the page says at a glance what has been touched.
  - **Images come from the media library.** Image fields carry a preview, a link input and a *Choisir dans la médiathèque* button that opens `AdminMediaPicker` (in-place `<dialog>`, same ancestry rule as the wizard). A link that is not http(s) is refused in the console and, if one arrives from stored data anyway, the page falls back to the authored photo. Hero backdrops are stored by key in `heroSlides`, so the editor shows the resolved URL, never the word `classroom`.
  - Structure stays in code: how many cards a section renders and where a button links are not editable, except the hero's two CTA targets, which pick between `/courses` and `/contact`.
- **Publishing** — Settings → Publication is the only place the console admits what it is connected to. It probes the session on entry and says so in one line: server connected, signed out of the server, or unreachable. Three actions, no automation: publish, load the server version, re-check. The result of the last operation is announced in an `aria-live` line, and a refused publish says what to do next rather than failing quietly. The panel also states, in the interface, that the inbox and subscriber list are never uploaded.
- **Login** — outside the shell but inside the same token scope; the honesty notice ("local demo, not secured for production") stays in the layout, never a banner. It appears only when the demo path is actually available.
- **Theme tab** — its colour swatches fall back to the design-system gold they stand for, and its intro says the settings apply to the public pages *and* this console.

## Invariants a re-skin must not break

Structural selectors the markup depends on: `.admin-stats .admin-stat:nth-child(2|3|4)`, `.admin-table tbody tr:last-child td`, `.seo-route-row + .seo-route-row`, `.admin-activity + .admin-activity`, `.admin-message-row:last-child`, `.admin-login-card form > label:not(.checkbox-label)`. Attribute hooks: `[aria-pressed]`, `[aria-invalid]`, `input[type='color']`, `:focus-visible`.

Behaviour is off-limits to a visual pass: the RHF + Zod login, the publish gate that requires a title and a description, the slug collision check, the DOMPurify emptiness check, the five persisted stores (`oh-admin-content` v5, `oh-landing-content` v1, `oh-media-library` v2, `oh-site-settings` v4, `oh-demo-submissions` v1) and their sanitising migrations, and the server contract behind them (`server/documents.ts` validates every write; `projectPublic` decides what an anonymous visitor may read). Changing what the console *saves* is a behaviour change, not a restyle.

`/admin/content` is gone. It edited three hero fields on slide one and its `heroOverrides` block left `oh-admin-content` with it; `oh-landing-content` seeds those same edits into `hero.0.*` on first run so nobody loses work.

`globals.css` used to hold a second copy of the shell geometry; it is gone, and admin.css is the only source. The dead pre-Axiora public rules still in `globals.css` (`.site-header`, `.main-nav`, `.trust-strip`, `.foundation-preview`, `.page-placeholder`, `.level-list`) are unreferenced and awaiting their own cleanup.
