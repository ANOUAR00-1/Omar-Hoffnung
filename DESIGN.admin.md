# Oura Admin — Style Reference
> warm paper record room — thin serif titles, one action blue, earth-tone record states

**Theme:** warm light (fixed)

This file documents the **admin-specific experience**. The public site now shares the Oura palette, typography, and paper/earth materials; its editorial layouts and components are documented in the root `DESIGN.md` and implemented in `swiss-brutalist.css`. Admin rules remain scoped to `.admin-shell` / `.admin-login-page` in `src/styles/admin.css`, which re-points shared semantic tokens (`--color-primary`, `--color-bg`, `--radius-button`, …) so generic components (`.button`, inputs, focus rings) reskin inside the admin only.

The admin is a fixed warm-light workspace: `color-scheme: light` is declared on the scopes, so dark theme, dark scrollbars and native dark controls cannot leak in. It reads like an archive: cream paper ground, white record sheets with hairlines, one decisive blue action per view, and record states drawn from earth ramps (sage / ochre / clay) instead of bright badge colors.

Direction contract: `.impeccable/surfaces/src-pages-admin.md` (Operate mode — density over display; honesty labels stay in the layout, not in banners).

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Paper Canvas | `#f7f1e8` | `--oa-canvas` | Shell/rail ground, notice and stamp fills — the resting surface |
| Sheet White | `#ffffff` | `--oa-surface` | Panels, tables, fields, modal sheets |
| Silver | `#cccac7` | `--oa-silver` | Selected borders, brand-mark ring, secondary strokes |
| Sunk | `#ececec` | `--oa-sunk` | Image wells on the silver stage |
| Hairline | `#e1dcd3` | `--oa-hairline` | The warm 1px divider — panels, rails, rows, topbar; form fields sit one step deeper at `#dcd6ca` |
| Ink | `#1c1b1a` | `--oa-ink` | Headings, body text, active tabs |
| Stone | `#4a4741` | `--oa-stone` | Secondary text, outlines, eyebrow table headers (AA on paper and white) |
| Mute | `#a8a5a0` | `--oa-mute` | Decorative icon strokes only — never text |
| Action Blue | `#2a72de` | `--oa-blue` | The single decisive CTA per view + focus rings + caret |
| Blue Strong | `#1f5ec2` | `--oa-blue-strong` | Primary button hover |
| Forest | `#224228` | `--oa-forest` | Selected-text ink on sage fills |
| Sage | `#849671` | `--oa-sage` | Published / created record states, chart ink |
| Sage Pale | `#ced4b8` | `--oa-sage-pale` | Published stamps, text selection wash |
| Gold | `#af751b` | `--oa-gold` | Honesty/demo stamp ink |
| Ochre | `#bc924c` | `--oa-ochre` | Updated states, activity journal |
| Gold Pale | `#ddbe78` | `--oa-gold-pale` | (reference) honesty ramp highlight |
| Gold Deep | `#684d07` | `--oa-gold-deep` | Honesty label ink |
| Clay | `#6b443d` | `--oa-clay` | Destructive confirms, pending alerts, destructive button fill |
| Espresso | `#39221e` | `--oa-espresso` | Destructive button hover |
| Error | `#e33a22` | `--oa-error` | Invalid field borders |
| Error Ink | `#b93215` | `--oa-error-ink` | Invalid field text (darker for AA on white) |
| Ink Band | `#19191c` | `--oa-ink-band` | Modal backdrop tint |

**Rule of one:** exactly one blue CTA per view (page action *or* save button — never both competing); blue is also the only focus color. All state color comes from the earth ramps: **sage** = published/created, **ochre** = updated, **clay** = pending/destructive, **gold** = honesty notices only.

## Tokens — Typography

### Families

| Role | Family | Stack token |
|------|--------|-------------|
| UI text | Inter | `--oa-font-ui: 'Inter', 'Noto Sans Arabic', system-ui, …` |
| Display (page titles) | Fraunces 300 | `--oa-font-display: 'Fraunces', 'Noto Serif Arabic', Georgia, serif` |

Arabic swaps automatically through the same stacks: Noto Sans Arabic for UI, Noto Serif Arabic for titles, and an `html[lang^='ar']` override drops all letter-spacing so glyph joins are never broken.

### Scale (as implemented)

| Role | Font | Weight | Size / line-height | Tracking |
|------|------|--------|--------------------|----------|
| Page title `h1` | Fraunces | 300 | `clamp(26px, 2.6vw, 33px)` / 1.14 | -0.01em |
| Panel title `h2` | Inter | 600 | 15.5px | -0.005em |
| Stat value | Inter | 500 | 30px / 1.1, tabular-nums | -0.01em |
| Body / descriptions | Inter | 400 | 14.5px / 1.55 (63.5%) | 0 |
| Table cells / fields | Inter | 400 | 13.5px | 0 |
| Small + metadata | Inter | 400–500 | 13px | 0 |
| Eyebrow labels (table heads, stamps) | Inter | 700 | 10.5px | 0.09em, uppercase |

There are **no kicker/eyebrow elements above headings** — uppercase tracking exists only on things that genuinely classify: table headers, status stamps, wordmark smalls.

## Tokens — Shapes, Elevation, Motion

| Item | Value |
|------|-------|
| Card / panel / modal radius | 24px (`--oa-radius-lg`) |
| Field radius | 12px (`--oa-radius-md`) |
| Small radius (chips, wells) | 8px (`--oa-radius-sm`) |
| Pills (buttons, nav, stamps) | 999px |
| Sheet shadow | `--oa-shadow-sheet` — deep soft drop for editor sheets on paper |
| Overlay shadow | `--oa-shadow-overlay` — modal elevation |
| Ease | `--oa-ease-out: cubic-bezier(0.16, 1, 0.3, 1)` |

**Cards use border XOR shadow.** Table/stat sheets carry a 1px hairline and no shadow; editor sheets and modals float on `--oa-shadow-sheet` / `--oa-shadow-overlay` with no border. Never both.

**One authored motion moment:** dashboard stat sheets rise 7px with a 60ms stagger cascade (`admin-rise`, 0.55s, `--oa-ease-out`). It is gated by `prefers-reduced-motion: reduce`. Everything else — buttons, rows, fields — transitions color/border at 0.15–0.18s and never moves layout.

## Components

### Shell & Rail
264px sticky rail on the paper canvas. Nav items are pills: stone text, transparent ground; the active item is a white pill with an ink label and a 6px sage dot at the inline-end edge. The rail itself is borderless; a single hairline seam on the content column (`border-inline-start`) is the only separation — never a double border. Brand lockup: 38px circled mark + wordmark on top, language switch and sign-out live in the topbar.

### Topbar
Cream bar over a hairline; gold-ink demo stamp (`LOCAL DEMO ACCESS`) at the start, account email truncated at 130–110px, then the language switch (pill group; selected = ink fill, canvas text) and an outline sign-out pill. Under 640px the bar wraps to two rows — never horizontal-scrolls.

### Page Frame
`width: min(1200px, 100%)` centered, `padding: 38px 40px 80px`. Title row: Fraunces 300 h1 + 62ch-max stone description; actions pinned to the end as pill buttons.

### Honesty Notice
`#f8f0e2` wash with `#ecdbb5` hairline border, 12px radius, 13px stone text. First-class layout citizen on Settings, Content, Messages and Subscribers — it is never a dismissible banner.

### Buttons
| Variant | Fill | Ink | Use |
|---------|------|-----|-----|
| `.button-primary` | Action Blue → Blue Strong hover | White | The one decisive action per view |
| `.button-outline` | Sheet White, stone 1px border | Stone → ink hover | Secondary actions, row edit/delete openers |
| `.button-danger` | Clay → Espresso hover | White | Destructive confirm inside modals |
| `.icon-button` | 34px circle, hairline | Stone | Row icon actions (edit, copy, delete) |

All pills: 42px min-height (34px in table rows), 600 weight 13.5px Inter. Never blue for destructive.

### Forms
Labels: 11px uppercase, 0.08em tracking, stone ink, 700 weight. Fields: white, 1px `#dcd6ca`, 12px radius, 14px text; focus = blue border + a solid 2px blue ring (`box-shadow: 0 0 0 2px`). `.field-error` = error ink text; `.form-success` = forest ink; both exist as first-class classes (they previously rendered unstyled).

### Tables
Header is the eyebrow row (10.5px uppercase stone, hairline below). Rows are separated by hairlines only — no zebra, no card-in-row. Hover is a paper tint `#faf6ee`. Titles 600 ink with an optional 12px stone subtitle line. The table scrolls horizontally inside `.admin-table-wrap` rather than squeezing columns.

### Status Stamps
Uppercase 10.5px pill, letter-spacing 0.08em: default = canvas fill + hairline + stone; `.is-published` = sage-pale fill, forest ink, no border. Updated/pending stamps follow the earth mapping (ochre / clay).

### Dashboard
Stat sheets (white, hairline, 24px radius) with stone icon+label and a 30px tabular value. Two-column body: 1.35fr journal / charts + 0.85fr aside. Chart is Recharts with sage stroke + sage-fading gradient, hairline dashed grid, stone 11px ticks and a styled tooltip — no blue, no default chrome. The activity journal draws tiny earth dots: **sage = created, ochre = updated, clay = deleted**, each with the verb spelled out beside it.

### Editor Sheets
Create/edit panels (`.admin-editor`, `.admin-content-editor` max-width 820px) are white sheets on `--oa-shadow-sheet`, 28px padding, no border. Language tabs are ink-fill pills on canvas. Rich text toolbar: canvas strip with stone glyphs, editor body white.

### Modal
Native `<dialog>` centered via `margin: auto` on `.ui-dialog` (shared fix — Tailwind's preflight `* { margin: 0 }` had been pinning every dialog to the top-left corner). Admin skin: 560px sheet, 24px radius, overlay shadow, ink-band backdrop; footer separated by a hairline with outline Cancel + clay confirm. Entrance is a 220ms fade-rise; Escape and focus return behave natively.

### Login
Fixed warm-light page, centered 460px sheet. Brand mark + wordmark at the inline-start edge, Fraunces 300 title, stone subtitle, gold-washed demo notice, credential disclosure (`بيانات الدخول التجريبية` / `Demo sign-in details`) with a `local demo — not secure for production` honesty line above it. Fields and the blue submit pill per the system.

### Media, Messages & Subscribers
Media cards: 16/10 image well (`--oa-sunk`), title + folder metadata, then icon actions and a copy-URL pill. Messages: two-pane grid, selected row = canvas wash, unread = a 7px sage dot before the subject + 600 weight. Subscribers list: hairline rows, count pill header, mailto link at the row end.

### Focus & Selection
`:focus-visible` = 2px Action Blue outline, 2px offset, on every control. Text selection = sage-pale with forest ink. Scrollbars: 10px, `#cfc8ba` rounded thumb, thin.

## RTL & Arabic

All spacing/dividers use logical properties (`margin-inline`, `border-inline-start`, …), so the whole admin mirrors correctly under `dir="rtl"`: rail flips to the right, active nav dot moves to the inline-end, table columns reverse, chart axes follow. Arabic gets Noto Sans Arabic (UI) and Noto Serif Arabic (titles) from the same stacks, and all letter-spacing is zeroed (`html[lang^='ar']` override) to protect glyph shaping. UI copy is trilingual fr/en/ar via `src/data/adminCopy.ts`.

## Do's and Don'ts

### Do
- Keep the admin permanently warm-light — `color-scheme: light` on the scopes, never react to the site theme
- Spend the blue on exactly one CTA per view; let earth tones carry every state
- Separate layers with border XOR shadow; paper vs sheet is the primary depth cue
- Draw record states from the ramps: sage published, ochre updated, clay pending/destructive, gold honesty
- Use stone (`#4a4741`) for secondary text and mute (`#a8a5a0`) only for decorative icons
- Keep Arabic on the Arabic stacks and zeroed tracking
- Gate non-essential motion behind `prefers-reduced-motion`

### Don't
- Do not reintroduce retired Perk tokens (electric lime, parchment `#f5f5eb`, OTSono) inside either surface; the public and admin implementations share Oura primitives but keep their own scoped component systems
- Do not add eyebrow/kicker labels above headings
- Do not use blue for destructive confirms — clay is the confirm voice
- Do not put colored left-border accents >1px on panels
- Do not stack border + shadow on one card, or zebra-stripe tables
- Do not raise secondary text above stone or drop it to mute for real content (contrast)
- Do not hardcode directional spacing — always logical properties

## Quick Start

### CSS Custom Properties (as scoped in `src/styles/admin.css`)

```css
.admin-shell,
.admin-login-page {
  --oa-canvas:      #f7f1e8;
  --oa-surface:     #ffffff;
  --oa-silver:      #cccac7;
  --oa-sunk:        #ececec;
  --oa-hairline:    #e1dcd3;
  --oa-ink:         #1c1b1a;
  --oa-stone:       #4a4741;
  --oa-mute:        #a8a5a0;
  --oa-blue:        #2a72de;
  --oa-blue-strong: #1f5ec2;
  --oa-forest:      #224228;
  --oa-olive:       #5c6f5d;
  --oa-sage:        #849671;
  --oa-sage-pale:   #ced4b8;
  --oa-gold:        #af751b;
  --oa-ochre:       #bc924c;
  --oa-gold-pale:   #ddbe78;
  --oa-gold-deep:   #684d07;
  --oa-clay:        #6b443d;
  --oa-espresso:    #39221e;
  --oa-error:       #e33a22;
  --oa-error-ink:   #b93215;
  --oa-ink-band:    #19191c;

  --oa-font-ui:      'Inter', 'Noto Sans Arabic', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --oa-font-display: 'Fraunces', 'Noto Serif Arabic', Georgia, 'Times New Roman', serif;

  --oa-radius-lg: 24px;
  --oa-radius-md: 12px;
  --oa-radius-sm: 8px;
  --oa-ease-out: cubic-bezier(0.16, 1, 0.3, 1);

  color-scheme: light;
  color: var(--oa-ink);
  font-family: var(--oa-font-ui);
}
```

### Example Prompt

Create an admin panel card: white `#ffffff` background, 1px `#e1dcd3` border, 24px radius, no shadow, 20–22px padding. Title in Inter 600 18px `#1c1b1a`; secondary text in 14.5px stone `#4a4741`. One primary action: blue `#2a72de` pill (white 600 13.5px text), hover `#1f5ec2`. Status as earth-ramp stamps, never bright badges. Focus state: 2px `#2a72de` outline, offset 2px.

## Files

- `src/styles/admin.css` — the full design system (tokens + components, scoped)
- `src/components/layout/AdminLayout.tsx` — rail/topbar markup
- `src/pages/admin/*` — the eight admin surfaces
- `src/data/adminCopy.ts` — trilingual copy (fr/en/ar)
- `src/components/ui/ui-dialog.css` — shared dialog base (centering fix lives there)
- Public world: `DESIGN.md` + `src/styles/swiss-brutalist.css`
