---
version: 1
slug: "src-pages-admin"
primary_target: "src/pages/admin"
related_targets: []
---

# Surface brief — /admin (content studio)

## Scope & mode
All routes under `/admin`: login, dashboard, content, the four collections (courses, stories, team, testimonials), blog, media, messages, settings. Mode: **Operate** — a working screen for the school's one maintainer to run the site's public content. Trilingual fr/en/ar including RTL. Demo-only auth and localStorage persistence are constraints, not defects to fix here.

## Audience, job, constraints
A single non-technical maintainer, in a bright office, occasionally, on laptop and phone. Job: keep public pages truthful — publish/retire records, answer messages, manage media, tune SEO. Constraints: all copy, data shapes, store behavior and i18n coverage stay identical; no dark theme (world is warm paper, `color-scheme: light`); destructive confirms stay deliberate; admin must never claim more than it does (demo analytics and sample data stay labelled).

## Chosen direction (user-pinned, `getdesign add oura`)
Warm-paper control room. `DESIGN.admin.md` carries the full token set. World lends type (Fraunces thin display serif at title scale, Inter/Libre UI voice, Noto Sans Arabic for AR UI), palette (canvas #f7f1e8 ground, white sheets, hairline #e1dcd3, ink #1c1b1a / stone #4a4741 text, action blue #2a72de reserved for the one decisive CTA), density, and one signature move — **earth-tone record states**: published/draft/honesty/destructive rendered as sage / silver / gold / clay stamps and data ink, never a second accent hue. Layout, navigation model and controls stay standard for the category (rail + top bar + work area), rebuilt in the world's component chrome: 24px sheets, hairline or shadow (never both), pill controls, 12px fields, tabular numerals.

## Memorable moment
The dashboard reads as the school's logbook: serif title on paper, dated activity feed with earth-toned dots, a sage-drawn visits chart, and honest "sample data" notes inked in gold.

## Unresolved
None. (Scope, dark mode, and fonts confirmed by the user, 2026-10-15.)

## Direction contract
THESIS: This surface owns "the school's records room as a calm paper journal" — every state inked, every action stamped — and refuses the category-default dark-blue SaaS admin and its card-wall dashboard. It is not a mood: the paper ground, hairline sheets, serif titles, earth state language and single blue CTA are the working system.
OWN-WORLD: Palette #f7f1e8 / #ffffff / #e1dcd3 / #1c1b1a / #4a4741 / #2a72de, earth ramps #849671 #ced4b8 #af751b #bc924c #6b443d #39221e; type Fraunces 300 titles over Inter UI with Noto Sans Arabic; components: pill buttons (blue decisive, stone outline, clay destructive), 24px white sheets with hairline, 12px fields, silver image wells, ink scrim over dialogs; recognizable with all copy removed by cream ground + hairlines + earth stamps alone.
STORY: The maintainer surveys what needs attention (drafts, unread messages), trusts each record's state at a glance, edits trilingual content without leaving one calm surface, and never reads a fake number as real.
FIRST VIEWPORT: Cream canvas; flush left rail — serif wordmark, ten pill nav rows (active row white sheet + sage dot), back-to-site at the foot; top bar with demo label, account email, FR/EN/AR pill group, logout; then serif page title + muted description and four white stat sheets with tabular numerals; beneath, the dated activity journal; right column: sage visits chart with gold-labelled sample note.
FORM: Operate-mode working screen; standard admin shell (rail, top bar, work area) with paper surfaces; structure candidates considered — journal-led dashboard, table-first collections, sheet editor — landed composition: list sheet + elevated white editor card. seed: none (unavailable).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
