# Admin Grid & Layout Redesign — Plan

**Status:** **complete** — Phases 0–7 done and verified on 25 November 2026
**Progress:** 0 baseline ✓ · 1 grid tokens & shell ✓ · 2 dashboard ✓ · 3 card grids ✓ · 4 data grids ✓ · 5 split views & editor ✓ · 6 forms & settings ✓ · 7 polish & proof ✓
**Surface:** the admin console only (`/admin/**`)
**Mode:** Operate — the operator scans, edits, publishes; expression must never cost a row
**Direction:** *Sharper workbench* — keep the Axiora identity (ink, paper, one gold, Satoshi, hairline sheets), replace the ad-hoc grid decisions with one grid grammar

---

## 1. Why this pass

The console already has a good token contract. The weakness is not colour or type — it is **grid behaviour**: how many columns, how tall a card is, where actions land, what happens at 768 px, and how much chrome is repeated per row.

Measured from the live console at 1440 × 900 and 390 × 844:

| Surface | What it does today | What it costs |
|---|---|---|
| Dashboard stats | 4 equal cards, no hierarchy, numbers float in a 104 px box | Nothing tells the operator where to look first |
| Dashboard body | `1.35fr / 0.85fr`; left column ends, right column continues | ~40% of the left column is empty page |
| Dashboard empty activity | A 300 px ruled box with one centred sentence | Reads as a missing feature, not an empty state |
| Pages list | `auto-fill 280px`; 11 cards each with a full-width black pill | 11 competing primaries; card actions dominate the content |
| Collections / Blog | Wide table; edit + delete consume ~220 px per row | Title column squeezed; status sits far from the title |
| Tables under 768 px | Table keeps its desktop width and clips | Status and actions are **off-screen**; no affordance to scroll |
| Media grid | `auto-fill 230px`; actions under a 1–2 line title | Button rows do not align across cards; delete wraps to its own line |
| Media toolbar < 640 px | Count chip stretches to full width | Reads as an empty input, not a count |
| Messages | Two-pane split; empty state is a giant ruled box | Honest copy, but the panel looks broken at rest |
| Page editor | Two stacked notices, then 15 identical rows | ~180 px of chrome before the first section; two buttons per row |
| Settings | 2-column form, some fields full-width | Ragged vertical rhythm; tabs wrap to 2 rows on mobile |
| Mobile rail | Horizontal strip, items clipped, no edge cue | Operators may not discover Courses/Settings |

The fix is systemic, not per-screen polish: **one column contract, one card anatomy, one table anatomy, one action hierarchy, one empty state**.

---

## 2. The design contract

### 2.1 One column contract

| Breakpoint | Content grid | Page gutter | Typical card columns |
|---|---|---|---|
| ≥ 1440 px | 12 columns, max 1360 px | 32 px | 3 or 4 |
| 1200–1439 px | 12 columns, fluid | 28 px | 3 |
| 1024–1199 px | 8 columns | 24 px | 2–3 |
| 768–1023 px | 8 columns | 20 px | 2 |
| 480–767 px | 4 columns | 16 px | 1 |
| < 480 px | 1 column | 14 px | 1 |

- **Gap scale:** 8 px inside a control group, **12 px** tight rows, **16 px** between cards, **24 px** between panels, **32 px** between page bands. Existing 18 px and 20 px grid gaps migrate to 16 or 24; no new in-between values.
- Primary grids stop using `auto-fill` where alignment matters (Pages, Media, copy fields). `auto-fill` stays only in the media picker, where tiles are intentionally elastic.
- All grids use `minmax(0, 1fr)` so long French/Arabic words cannot widen a column.

**Grid inventory and target**

| Selector | Today | Target |
|---|---|---|
| `.admin-stats` | `repeat(4, 1fr)` | 4 → 2 at 1024 → 2 at 640 (never 1: numbers pair well) |
| `.admin-dashboard-columns` | `1.35fr / 0.85fr` | 8/4 split ≥ 1280; stack at 1140 |
| `.admin-form-grid` | `repeat(2, 1fr)` | 2 with explicit spans; 1 below 640 |
| `.media-grid` | `auto-fill 230px` | 4 / 3 / 2 / 1 by breakpoint |
| `.admin-message-grid` | `1fr / 0.72fr` | 7/5 split ≥ 1200; 1 column below |
| `.admin-pages-grid` | `auto-fill 280px` | 3 / 2 / 1 |
| `.admin-copy-grid` | `auto-fill 280px` | 2 / 1 |
| `.admin-picker__grid` | `auto-fill 180px` | stays elastic; min 140 at narrow |
| `.admin-language-tabs` | wrapping pills | horizontal snap rail with edge fade |
| `.admin-table` | fixed desktop table | table ≥ 768; stacked row cards below |

### 2.2 One card anatomy

Every card grid (Pages, Media, Stats) gets the same three-part anatomy:

```
┌──────────────────────────────┐
│ eyebrow / index     status   │  header: identity + state
│ Title                        │
│ route • meta                 │
├──────────────────────────────┤
│ body (optional, clamped)     │
├──────────────────────────────┤
│ secondary action   primary → │  footer: pinned to the bottom
└──────────────────────────────┘
```

- Uniform height per row: cards stretch, footer aligns to the bottom, no ragged button lines.
- **One primary per card maximum**, and only when the card *is* the screen's job. The Pages list moves `Modifier la page` to a text action with an arrow; the whole card's title becomes the primary link target. Media keeps `Copier l'URL` as a quiet outline action plus two 40 px icon buttons.
- Titles clamp to two lines with a reserved height, so a one-line and a two-line title produce the same footer position.
- Hover: hairline → gold line, `shadow.1` → `shadow.2`; focus-within gets the same treatment plus a 2 px focus ring.

### 2.3 One data-grid anatomy

Collections (Courses, Stories, Team, Testimonials, Blog) share four column roles:

| Role | Behaviour |
|---|---|
| **Identity** | flexible (`minmax(0, 1fr)`), title + one metadata line (slug, summary, label) |
| **Meta** | fixed minimum 120 px, tabular numbers for ratings/read time |
| **State** | status chip, 96 px |
| **Actions** | auto width, 1 px inline-start divider, quiet text buttons at ≥ 1024, one `…` row menu below 1024 |

- Row height 56 px (blog 64 px for the two-line title), 1 px hairline between rows, hover fills `--oa-sunk`, last row loses its border.
- Sticky header inside the panel when the list scrolls; 11 px uppercase labels with `scope="col"`.
- **Below 768 px the table becomes stacked records**, not a clipped table: each `<tr>` renders as a card with label/value pairs (title, category, status) and a full-width action row. This keeps edit/delete reachable without horizontal scrolling.
- The count chip stays compact in every toolbar (`flex: 0 0 auto`), including mobile.

### 2.4 One action hierarchy

1. **Page-level primary** — one per screen, in the page header (Ajouter, Enregistrer).
2. **Card/row primary** — text action with arrow, not a filled pill.
3. **Secondary** — outline button only for a real second choice.
4. **Destructive** — never a visible row button at rest; it lives in the row menu or the confirmation dialog.
5. **Icon buttons** — 40 px desktop, **44 px touch**, always with `aria-label` and a tooltip (`title`).

This removes roughly 20 filled buttons from the Pages list and 25 outline buttons from the blog table without losing an action.

### 2.5 One empty state

`AdminEmptyState` becomes a compact block: 96–120 px min-height, start-aligned icon, one 14 px sentence, optional single action, hairline top/bottom inside the panel. No giant ruled box, no centred orphan sentence. Used by dashboard activity, collections, media, messages, subscribers, page editor.

### 2.6 Density and type

- Unchanged: 14 px data, 16 px controls, 20 px page title, 11 px uppercase labels, Satoshi + Noto Sans Arabic.
- Stat values rise to 28–32 px with `tabular-nums`; card titles stay 18 px.
- Control heights: 40 px compact, 44 px default form control, 44 px touch target on mobile.
- Numeric columns (`counts`, ratings, read time, revisions) always tabular.

### 2.7 Colour and ornament

No palette change. Structure comes from hairlines, not boxes inside boxes. Gold is reserved for focus, active state, published state, and **one** rule per page. The two golds rule still holds (deep gold for text, bright gold for ornament). Status chips keep gold paper for live, clay for destructive, hairline for neutral.

### 2.8 Responsive rules

- No horizontal page scroll at 320–1440 px.
- Tables reflow at 768; card grids step down; the settings form becomes one column; split views stack detail above list only when a back control exists.
- Mobile rail becomes a horizontal **snap rail**: 44 px items, scroll-snap, edge fade, active item scrolled into view, `aria-current` preserved.
- Toolbars wrap by priority: search full width, filter next line, count pinned inline with the search label — never stretched.

### 2.9 RTL and accessibility

- Logical properties only (`margin-inline`, `inset-inline`, `border-inline-start`); no new `left`/`right`.
- Arabic keeps zero tracking; numeric runs stay `dir="ltr"`.
- Focus is always visible: 2 px deep-gold ring, 2 px offset; row menu and card links included.
- Reduced motion keeps hover/focus state changes instant.
- No information moves to hover-only; hover is an enhancement, never the only path to an action.

---

## 3. Surface-by-surface plan

### 3.1 Shell, page frame, mobile rail
- `.admin-page` gets a max-width of 1360 px with a centered content column; the shell rail stays 264 px (248 px at 1200).
- Topbar: keep, but truncate the operator e-mail with a `title` and give the logout button a 44 px touch height on mobile.
- Mobile rail: snap rail with fade; active item auto-scrolled into view; "Retour au site" stays at the end.
- **Files:** `frontend/src/styles/admin.css`, `frontend/src/components/layout/AdminLayout.tsx` if the nav needs a scroll container ref.

### 3.2 Dashboard — *the pulse*
- **Stats:** one 4-up strip. Each tile: icon + label on one line, value 32 px, detail line with reserved height. When unread messages > 0, that tile gets a gold-paper ground and a clay dot; the others stay paper. This is state, not decoration.
- **Quick actions:** a 4-up action grid (icon tile, label, one-line hint) instead of pills. One action is visually primary (Pages).
- **Body:** 8/4 split. Left column: quick actions + activity. Right: analytics + "À vérifier". Both columns use `align-self: start`; the activity panel gets a minimum height, not a fixed empty box.
- **Empty activity:** compact empty state with a link to Pages.
- **Acceptance:** at 1440 the two columns end within ~80 px of each other; at 390 the stats are 2×2, quick actions 2×2, and nothing is clipped.

### 3.3 Pages list — *the index*
- 3 / 2 / 1 card grid, uniform card height.
- Card header: decorative 2-digit index (gold, `aria-hidden`), page name, route as a code chip.
- Body: two counters (`modifiés`, `masquées`) as compact numeric blocks, not a run-on sentence.
- Footer: `Modifier la page →` text action (stretched link over the card) and a separate `Ouvrir` icon link. No filled pill.
- The notice + demo menu become one full-width context bar above the grid; the menu wraps under the notice below 640.
- **Acceptance:** three cards per row at 1440, two at 1024, one at 390; every card's footer sits on the same line; the black pill count drops from 11 to 0.

### 3.4 Collections and Blog — *the ledger*
- Apply the shared table anatomy from §2.3.
- Blog identity cell carries title (2-line clamp) + slug; category becomes a neutral chip; read time is tabular.
- Row menu (`Modifier`, `Supprimer`) at < 1024; at ≥ 1024 keep two quiet text buttons separated by a hairline.
- Toolbar: search grows, count chip compact, one optional filter slot on the inline end.
- **Acceptance:** at 768 each record is a readable card with all actions; at 390 nothing scrolls sideways; title column is the widest at every width.

### 3.5 Media — *the contact sheet*
- Explicit 4 / 3 / 2 / 1 columns; 16:10 thumbs; title clamped with reserved 2-line height; folder as a small label; footer actions pinned.
- Footer: `Copier l'URL` quiet outline, edit and delete as icon buttons; the three sit on one line at every width (icons keep 44 px touch).
- Count chip compact; toolbar wraps search → folder → count.
- Picker grid inherits the same tile radius and gap tokens.
- **Acceptance:** button rows align across all four cards; no card has a second action line; the mobile count is a chip, not a bar.

### 3.6 Messages — *the inbox*
- Keep the list/detail split, but 7/5 at ≥ 1200.
- List rows: name + unread dot, subject, date; selected row gets a gold inline-start bar (2 px) rather than only a fill.
- Detail panel: sticky at ≥ 1200, actions in the header, one primary `Répondre`.
- Empty messages and empty subscribers use the compact empty state with honest copy and no fake action.
- **Acceptance:** empty inbox reads as "nothing here yet", not as a broken table; at 390 the detail appears first with a "back to list" control.

### 3.7 Page editor — *the outline*
- Merge the two notices into one collapsible context note above the toolbar.
- Sticky toolbar: language rail, search, dirty count, reset. On scroll, only the toolbar sticks; the page title scrolls away.
- Section rows become 56 px grid rows: index / title / meta / actions. `Modifier les champs` becomes one quiet action; the Actions menu stays.
- Expanded body: copy grid 2 columns at ≥ 1024, 1 below; group tabs become a snap rail on mobile.
- Keep `.admin-pages-section`, `.admin-pages-card`, `.admin-copy-field` and every structural selector named in `DESIGN.admin.md`.
- **Acceptance:** first section visible above the fold at 900 px height; row height consistent across pinned and numbered sections; no double notice.

### 3.8 Settings — *the form*
- Group fields into fieldsets with 11 px legends: **Identité**, **Contact**, **Réseaux**, **SEO**.
- Two-column grid with explicit spans: short fields 1 column, addresses/URLs/descriptions full width. No more accidental ragged rows.
- Tabs become an underline tab bar that snaps horizontally on mobile; the active tab keeps the ink rule.
- Save bar: sticky at the bottom of the panel on long tabs, with the dirty state in words, not a colour alone.
- **Acceptance:** fields align in pairs at 1440; one column at 640; tabs never wrap into two rows.

---

## 4. Shared primitives

CSS-first; no new dependency and no store/behaviour change.

| Primitive | Replaces | Used by |
|---|---|---|
| `--oa-gap-1/2/3/4` (`8/12/16/24`) | ad-hoc 18/20 px gaps | every grid |
| `.admin-grid` + `--cols` | repeated `grid-template-columns` | Pages, Media, stats |
| `.admin-card` | `.admin-pages-card`, `.media-card` anatomy | Pages, Media |
| `.admin-data` | `.admin-table` roles | collections, blog, subscribers |
| `.admin-split` | dashboard / messages splits | dashboard, messages |
| `.admin-empty` (rework) | all current empty boxes | 6 surfaces |
| `.admin-row-actions` | table action cells | collections, blog |

`AdminRowMenu` gains an optional icon-only trigger for the < 1024 table row; its keyboard behaviour (Escape, outside click, focus return) stays untouched.

---

## 5. Build phases

Each phase is shippable and verifiable on its own.

| Phase | Deliverable | Size | Done when |
|---|---|---|---|
| **0 — Baseline** | Screenshots at 1440/1024/768/390 in FR + AR; selector audit of the six QA suites; recorded current route/console errors | S | A before-set exists to compare against |
| **1 — Grid tokens & shell** | Gap tokens, page max-width, breakpoint rules, mobile snap rail, compact count chip, toolbar wrapping | M | 21 routes render at all four widths with no page-level horizontal scroll |
| **2 — Dashboard** | Stats strip, quick-action grid, 8/4 body, compact empty activity, pending/analytics alignment | M | Columns end together; unread state is visible; 390 stacks cleanly |
| **3 — Card grids** | Pages list + Media + picker: one card anatomy, uniform heights, demoted actions, index numerals | M | Card footers align; zero filled pills in the Pages list; media actions on one line |
| **4 — Data grids** | Shared table anatomy, sticky header, row menu < 1024, stacked row cards < 768, compact toolbar count | L | Blog + 4 collections fully operable at 390 with no sideways scroll |
| **5 — Split views & editor** | Messages 7/5 + compact empties; page editor notice merge, sticky toolbar, 56 px rows, copy grid | L | First section above the fold; one notice; row rhythm consistent |
| **6 — Forms & settings** | Fieldset grouping, explicit spans, snap tabs, sticky save bar; wizard form grid uses the same tokens | M | Settings pairs align at 1440, single column at 640, tabs never wrap |
| **7 — Polish & proof** | RTL pass, keyboard pass, 44 px touch audit, `impeccable detect`, docs, QA-suite selector updates, full re-run | M | All gates + six suites green; report updated |

**Ordering rule:** tokens and the table/card primitives land before any screen uses them. No screen gets a one-off grid value.

---

## 6. Verification

**Visual matrix**
- Widths: 1440, 1280, 1024, 768, 390.
- Languages: FR, EN, AR (`dir="rtl"`).
- States: empty, populated, selected, dirty, open row menu, expanded section, wizard step 1/2, confirmation dialog.

**Behaviour regression**
- Re-run the six browser suites from the admin test report. Selectors may change only where the plan intentionally changes DOM; update the scripts in the same phase.
- Re-run `qa-admin-sweep.mjs` for 21 routes, 0 console errors, 0 failed requests.
- Keyboard: tab through shell → page → card/row actions → menu → dialog; Escape returns focus; no trap.
- Check stores still round-trip (`settings` save, record create/edit/delete, media add/edit/delete, page override revert).

**Gates**
- `npm run typecheck`
- `npm test` (107 passed / 1 skipped baseline)
- `npm run build`
- `impeccable.cmd detect` on every changed UI file
- Manual contrast check on the gold states the Theme tab can produce (deep gold stays the default)

**Measured targets**
- 3 cards/row on Pages at 1440; 4 media/row; 4 stats on one row.
- 56 px collection rows, 64 px blog rows.
- Zero clipped actions at 390.
- No horizontal scrollbar on any admin page at 320 px.
- First editable row on `/admin/pages/home` within the first 900 px of the viewport.

---

## 7. Guardrails (must not break)

- **Token names frozen.** `--oa-sage`, `--oa-hairline`, `--oa-stone`, `--oa-surface`, `--oa-ink`, `--oa-silver` are read from JS for the chart. Re-point values only; never rename.
- **Ancestry carries the theme.** Nothing moves into a portal; `Modal` stays in place.
- **Bridge untouched.** `--color-*`, `--radius-*`, `--shadow-soft` keep theming `ui.css`, dialogs and the rich-text editor.
- **Behaviour is out of scope:** RHF + Zod login, publish gate, slug collision, DOMPurify content check, the five persisted stores, server document validation.
- **Structural selectors stay** unless updated everywhere: `.admin-pages-card`, `.admin-pages-section`, `.admin-copy-field`, `.admin-copy-image`, `.admin-stats .admin-stat:nth-child(2|3|4)`, `.admin-table tbody tr:last-child td`, `.seo-route-row + .seo-route-row`, `.admin-activity + .admin-activity`, `.admin-message-row:last-child`, `.admin-login-card form > label:not(.checkbox-label)`.
- **Attribute hooks stay:** `[aria-pressed]`, `[aria-invalid]`, `[aria-expanded]`, `input[type='color']`, `:focus-visible`.
- **RTL** through logical properties; Arabic zero tracking; isolated numeric runs.
- **No new dependency, no framework, no icon-set change** (lucide stays).
- **Public site untouched** — `swiss-brutalist.css` is not part of this pass.

---

## 8. Explicitly out of scope

- Bulk select, sorting, a table/card view toggle, drag-to-reorder.
- New fields, new screens, new stores, server or publish changes.
- A new palette, new fonts, dark mode, or a replacement visual identity.
- The wizard's step logic and validation (only its form grid inherits the new tokens).
- Uploading media to the server (still browser-local).

If any of these become desirable, they are a separate plan.

---

## 9. Open decisions (recommended defaults)

1. **Desktop row actions** — two quiet text buttons (`Modifier`, `Supprimer`) or one overflow menu at ≥ 1024?
   *Recommendation:* text buttons at ≥ 1024, overflow menu below. Keeps the common action one click away on desktop without shouting.
2. **Pages card click target** — whole-card link or title link?
   *Recommendation:* stretched title link with the external "Ouvrir" as a separate control. Whole-card links make nested controls invalid.
3. **Mobile rail** — snap rail or a "More" sheet?
   *Recommendation:* snap rail with edge fade and active-item scroll. It keeps every area one tap away and is the smaller behavioural change.

---

## 10. Deliverables when the plan is approved

- Reworked `frontend/src/styles/admin.css` with the grid/tables/card/empty primitives.
- Updated admin pages/components listed in phases 2–6.
- Updated `DESIGN.admin.md` (grid contract, card anatomy, responsive rules, action hierarchy).
- Updated QA scripts where DOM intentionally changes; fresh admin test report addendum.
- Green typecheck, tests, build, detector.
- Nothing committed unless asked.

---

## 11. As built (record of the landed phases)

### Phases 1–3 — tokens, shell, dashboard, card grids

- `.admin-grid` + `--cols`, `--oa-grid-gap`, `.admin-arrow` primitives; gap tokens and the page frame from §2.1; snap rail with edge fade; `.admin-table-wrap` `position: relative` fix; compact count chip.
- Dashboard: stats 4/2/1 (never 1 column), 8/4 split at ≥1141, quick actions 2×2 at ≤767, unread gold-paper tile, activity `slice(0, 6)` inside a 340 px panel, honest empty states.
- Card grids: Pages 3/2/1 columns with index numerals `01…`, stretched title link, second-line actions; media 4/2 up, hairline footer band, 2-line clamped titles; picker `auto-fill`; 44 px touch targets at ≤767.
- Verified: 84/84 overflow matrix, route sweep 21/21, `qa-admin-actions` 27/27, `qa-admin-features` 16/16, `qa-admin-media` 14/14, `qa-admin-crud` 25/25, `qa-admin-settings` 19/19, RTL FR/EN/AR, detect 0.

### Phase 4 — data grids (as landed)

Columns carry a role class so the anatomy is shared by every table:

| Role | Rule | Purpose |
|---|---|---|
| `.col-identity` | `width: auto` | title + metadata line; takes the remainder |
| `.col-meta` | `width: 1%`, `min-width: 150px` | category / level / role / read time |
| `.col-state` | `width: 1%`, `min-width: 96px` | status chip |
| `.col-actions` | `width: 1%`, `border-inline-start: 1px` | action cell divider |
| `.col-num` | `min-width: 0` | numeric columns (drops the 120/150 px floor) |

- **Rows:** 56 px collection rows (`height` on `tbody td`, 6 px block padding); 64 px blog rows. Titles clamp to one line with an ellipsis in collections; the blog identity flows title + slug through one `.admin-table-clamp` 2-line box so a long title eats its own metadata line instead of growing the row. `middle` vertical alignment keeps the title and metadata pair centred.
- **Header:** `position: sticky` inside `.admin-table-wrap` (`max-height: min(64vh, 720px)`), 11 px uppercase labels on a two-line budget (`line-height: 1.2`, 8 px padding), inset hairline shadow instead of a collapsed border, `scope="col"` on every header, and `role="table|rowgroup|row|columnheader|cell"` so the semantics survive the `display` change below 768.
- **Action hierarchy:** quiet text buttons at ≥ 1024 (transparent, 13 px semibold stone, hairline divider between them, clay for destructive; scoped through `.admin-shell` with a 4 px radius so the shared pill rule and its 999 px radius never apply); below 1024 the two buttons give way to one 40 px `…` `AdminRowMenu` (`trigger="icon"`, same Escape/outside-click behaviour, destructive only inside the panel).
- **Below 768:** the table becomes a stack of row cards — `thead` is `display: none` (its labels would be announced twice), each cell shows `data-label` via `::before`, the identity cell is a block heading (label above title + metadata, both wrapping), the action cell is a full-width row of 44 px buttons, the wrap drops its max-height, and the document has no horizontal scroll.
- **Toolbar:** search grows (`flex: 1 1 240px`, max 420 px), the count chip stays compact (`flex: 0 0 auto`), the stacked toolbar resets the grow so the field is full width.
- **Blog specifics:** category as a neutral hairline chip (`999px`, canvas fill), read time tabular, slug inline after the title, `admin-table--blog` 64 px rows.
- Copy: `manager.actions` added to FR/EN/AR console strings for the `…` trigger's accessible name.

Verification (all re-run after the final CSS/markup edits):

- Measurements at 1440 / 1024 / 900 / 390: row heights `[56]`, blog `[64]`, identity widest at each width, `scope` on all headers, sticky header holds (`gap 0`), divider 1 px, no menu at ≥ 1024 and no quiet buttons below, stacked cards at 390 with 44 px buttons and 0 document overflow, search filters `6 → 0 → 6`.
- RTL: `dir=rtl` flips the table (`firstCellRightmost: true`), the divider stays on the inline-start edge, 0 overflow.
- Suites: `qa-admin-actions` 27/27, `qa-admin-features` 16/16, `qa-admin-crud` 25/25, `qa-admin-media` 14/14, `qa-admin-settings` 19/19, `qa-admin-rtl` FR/EN/AR, overflow matrix 84/84 clean, route sweep 21/21 with 0 console errors and 0 failed requests.
- Gates: typecheck exit 0, tests 107 passed / 1 skipped, build green, `impeccable detect` 0 anti-patterns on the six touched files (4 pre-existing 10 px advisories remain in untouched rules).

### Phase 5 — split views & page editor (as landed)

**Messages — the inbox**

- Split: one column by default, `7fr / 5fr` from 1200 px up; the reading pane is sticky only while that split exists (`top: 88px` under the sticky topbar). Below 768 it becomes master/detail: list first, and opening a message swaps in the pane with a 40 px `Back to list` control. The default fallback message never paints a selected row while the list is alone on screen.
- Rows: sender + date on line one, subject on line two, the unread dot kept, and the open message gets a 2 px gold inline-start bar (`border-inline-start`, so it flips in RTL) in addition to the canvas fill. The redundant read/unread word became a visually hidden state label.
- Pane: actions moved into the header — one primary `Répondre` (mailto) and the destructive `Supprimer` inside the shared `…` menu, still behind the confirm dialog. At 390 the header stacks and the reply button fills the row, so the email no longer breaks mid-word.
- Subscribers keep the panel, compact count chip and the shared empty state.

**Page editor — the outline**

- The two notices became one collapsible `À propos de cet éditeur` note (`.admin-pages-note` on the notice shell) above the toolbar; closed by default. Exactly one `.admin-notice` remains on the page.
- Toolbar is sticky under the topbar (66 px; 60 px once the shell collapses at 900; static on phones) and carries the language rail, search, dirty count and page reset. The H1 scrolls away; sections get `scroll-margin-top` so a jump never lands under the bar.
- Section rows are 56 px at ≥768: index · title (ellipsised) · counts + edited flag · state chip · quiet `Modifier les champs` text action with a rotating chevron · Actions menu. The outline button is gone. On phones the bar reflows to two lines at a consistent 110 px — title + Actions, then counts + state + the edit action — and the group tabs become a horizontal snap rail.
- Copy grid is exactly two columns at ≥1024 and one below; textareas still span both. `Fermer les champs` labels the open state (new copy key), alongside `contextNote`, `backToList` and `reply` in FR/EN/AR.
- Type ramp: the last four 10 px advisories in the touched CSS (section flag, copy flag, authored hint, group count) moved to the 11 px floor.

Verification (after the final CSS pass):

- Messages at 1440: columns 634/453 px (7/5), sticky pane, 2 unread dots, 2 px gold bar, header holds reply + menu, 0 overflow. At 1200 the split and stickiness hold; at 900 one column and static pane.
- Messages at 390: list only (pane `display: none`); opening a row hides the list, shows the 358 px pane and `Retour à la liste`; back restores the list; reply stacked full width; 0 overflow.
- Editor at 1440: one notice, note closed, first section at 367 px (above the 900 px fold), every bar 56 px, quiet action has no border and a 40 px target, copy grid two equal columns, toolbar pins at 66 px after scrolling 800 px while the H1 is off-screen.
- Editor at 900: bars 56 px, copy grid one column; at 390: bars 110 px, toolbar static, group rail scrolls 133 px with snap, copy grid one column, 0 overflow.
- RTL (AR): `dir=rtl`, gold bar on the inline-start edge, list on the right, 0 overflow.
- Suites: `qa-admin-actions` 27/27 (the sections still expand by their accessible name), `qa-admin-features` 16/16 (honest empty inbox restored), `qa-admin-settings` 19/19 (preview path), `qa-admin-rtl` FR→EN→AR, route sweep 21/21, overflow matrix 84/84.
- Gates: typecheck 0, tests 107 passed / 1 skipped, build green, `impeccable detect` exit 0 with no advisories left in the touched files.

The inbox demo rows used for measurement were seeded into the app's own browser-local store and removed again before the suites ran; the repository carries no fabricated messages.

### Phase 6 — forms & settings (as landed)

**Fieldsets and explicit spans**

- General now reads in three named bands — `Identité · Contact · Réseaux` — as real `<fieldset>`s with 11 px uppercase legends and hairline dividers, no boxes. Addresses, the Maps link and the contact e-mail span the full grid; everything else takes one column, so pairs align and no band ends in a ragged half-row.
- SEO splits into `Valeurs par défaut` and `Pages du site`. Each route is now one band pairing its title and its description (`.admin-form-pair`, 16 px gutter) instead of stacking four full-width controls, which halves the tab's height; the ten inputs and the `.seo-route-row + .seo-route-row` rules stay.
- The Thème and E-mail tabs deliberately kept **no** fieldset: a legend repeating the tab name is duplication, and each is a single group of five or fewer fields.

**Underline tabs**

- `.settings-tabs` is an underline bar over the `admin-language-tabs` pills: 2 px transparent bottom border, ink when `aria-pressed="true"`, ink text, 42 px (44 px ≤767) target, `margin-inline-end` per tab so the rule sits under the label only. It is `flex-wrap: nowrap` with `overflow-x: auto` + `scroll-snap-type: x` and hidden scrollbars, so it is always one row — scrolls 133 px at 390, no scrollbar, no second row at any width. The language pills in other screens are untouched: the rules are scoped to `.admin-shell .settings-tabs button`.

**Sticky save bar with a written state**

- General, SEO and E-mail get `.admin-form-footer.is-sticky`: stuck to the bottom of the panel (bleeding to its padding edge, `background: var(--oa-surface)`, z-index under the topbar), with the pending work stated in words — `Modifications non enregistrées.` in deep gold with a small dot, `Tout est enregistré sur cet appareil.` in stone. Dirty is computed by comparing the draft with the store, so it clears the moment a save lands.
- The save button is never disabled, so the existing suites' repeated submit still confirms. `.form-success` keeps the aria-live confirmation.

**Wizard parity**

- The record wizards were already on `.admin-form-grid`; measured: two equal columns, 16 px gap, 44 px fields, 6 px radius at 1440, one column at 390.

Verification:

- General 1440: 3 legends, grid 522.5 + 522.5 px, name/city tops equal, Instagram pair tops equal, the three full-width fields 1061 px = the grid width, tab bar one row with 2 px ink underline and 0 radius, save bar 1109 px inside the 1111 px panel, 0 overflow.
- Dirty → save: status flips `dirty` → `clean` and the toast appears; a second fill + save restores the value.
- SEO 1440: 2 legends, 8 route rows, 10 inputs, route pair 522.5 + 522.5 px; after scrolling 1400 px the bar pins at 900/900 viewport bottom, white, sticky.
- SEO pairs hold at 1440/1024/900 (185 px bands) and collapse to one column (270 px) at 640 and 390; tab bar one row everywhere.
- General 640 and 390: one column; 390 tabs have 44 px targets and scroll 133 px; the save bar pins at the viewport bottom mid-scroll (420 px) and releases at the panel end; width 356 px inside the 358 px panel; 0 overflow.
- Theme and E-mail: no duplicate legends, notice-to-form gap 16 px, two columns.
- RTL (AR): `dir=rtl`, Arabic legend, first tab on the right edge, underline intact, 0 overflow.
- Suites: `qa-admin-settings` 19/19, `qa-admin-features` 16/16, `qa-admin-actions` 27/27, `qa-admin-rtl` FR→EN→AR, route sweep 21/21 (0 console errors, 0 failed requests), overflow matrix 84/84 clean with 0 missing H1.
- Gates: typecheck 0, tests 107 passed / 1 skipped, build green, `impeccable detect` exit 0 on the three touched files.

### Phase 7 — polish & proof (as landed)

**RTL pass.** All 21 routes measured in AR at 1440 and 390: `dir=rtl` everywhere, the rail sits on the right at 1440 and spans the phone width at 390, no horizontal overflow on any route, every page still resolves a single `main h1`, and the active rail item's gold inline-start rule flips with the direction.

**44 px touch audit (390 px).** Every visible control on 21 routes, plus the settings Languages tab, both record wizards and the fully expanded page editor, was measured. Eleven small groups were found and fixed in one `.admin-shell` block scoped `@media (max-width: 767px)`:

| Control | Before | After |
|---|---|---|
| Toolbar search input (its own hit area inside the pill) | 22 px | input fills the pill; pill and input 44 px |
| Content-language pills (page editor) | 36 px | 44 px |
| Group tabs and sub-group tabs | 34 px | 44 px |
| Group prev/next nav | 30 px | 44 px |
| Row-menu items | 36 px | 44 px |
| Standalone action links: card "Ouvrir la page", detail header "Publier dans les paramètres", empty-state and pending-panel links | 19–29 px | 44 px |
| Manager toolbar primary button, section bar Actions/menu, `Modifier les champs`, messages back control | 36–40 px | 44 px |
| Wizard close | 40 × 40 px | 44 × 44 px |
| Wizard step buttons, wizard footer buttons | 40 / 36 px | 44 px |
| Settings tab bar ("SEO" was 42 px wide) | 42 px min | padding raised; smallest tab 46 px |
| Checkbox labels (the label is the target, the input is 18 px) | 18 px | label 44 px |

Two exemptions are measured, not assumed: the Pages card's edit link is 22 px but its `::after` stretches over its whole 255–277 px card, and a language checkbox is 18 px inside a 44 px label.

**Keyboard pass.** Focus ring is the console's own 2 px gold outline on every control. Two defects were found and fixed:

- **Row menu → confirm dialog.** Escape closed the confirm and dropped focus on `<body>`, because the native `<dialog>` restores focus to the element that had it before it opened — the row-menu item, which is then hidden. `AdminRowMenu` now hands focus to its own summary before running the item, so focus lands on a control that is still on screen.
- **Group tablist.** Arrow keys, Home and End changed the selected tab but left focus on the old one, because selection ran *after* focus and its first act is to blur the active element. Selection now runs first, focus second; focus follows the selection, including `End` → "Avancé".

Shell tab order, the outline, the section toggle (Enter toggles, label flips), and the dashboard tiles were verified unchanged.

**Final proof** — six suites, sweep and overflow matrix all re-run after these changes:

- `qa-admin-actions` 27/27 · `qa-admin-crud` 25/25 · `qa-admin-media` 14/14 · `qa-admin-features` 16/16 · `qa-admin-settings` 19/19 · `qa-admin-rtl` FR→EN→AR
- Route sweep 21/21, 0 console errors, 0 failed requests; overflow matrix 84/84 clean, 0 missing H1 (the four `ERR_BLOCKED_BY_ORB` requests seen on one run were a QA image left in the browser-local media library by an earlier suite; it was removed and the matrix re-ran clean — the repository and the seeded baseline are untouched)
- Gates: typecheck exit 0, tests 107 passed / 1 skipped, production build green, `impeccable detect` exit 0 on every changed UI file

**Post-pass walkthrough (26 November 2026, agent-browser).** The console was re-driven with the newly installed `agent-browser` CLI (0.44.0 / Chrome 158) after the Playwright harness was emptied by an environment reset. The sweep was clean — 21 routes at 1440 with an `h1` each, `dir=ltr`, 0 overflow, 0 page errors, 0 console errors; the same at 390 in Arabic, with 0 controls under 40 px — and the CRUD, settings, page-editor, media, messages and RTL flows all behaved. Two honesty defects surfaced and were fixed:

- **Stale publish status.** Reverting the last edited field cleared the override and the on-page count but left the header claiming `Modifications non publiées`; `dirty` now follows the override map (`frontend/src/store/landingContent.ts`) and a unit test covers blank commit, field reset and path reset.
- **Filtered ≠ empty.** A media search matching nothing showed the library-empty copy; the two states now have their own FR/EN/AR sentences (`adminCopy.ts`, `AdminMediaPage.tsx`).

Gates after the fixes: typecheck exit 0, tests 108 passed / 1 skipped, production build green, `impeccable detect` exit 0 on the three changed files. The full addendum is in `admin-console-test-report.md`.
