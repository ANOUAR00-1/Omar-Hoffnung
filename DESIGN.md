---
name: Omars Hoffnung Public
description: Axiora Engineer-inspired design system for the school's public landing page.
colors:
  ax-black: "#000000"
  ax-ink: "#0a0a0a"
  ax-gold: "#d4af37"
  ax-gold-deep: "#8a6508"
  ax-gold-fill: "#a8801c"
  ax-gold-wash: "rgba(212, 175, 55, 0.10)"
  ax-gold-line: "rgba(212, 175, 55, 0.40)"
  ax-graphite-1: "#f7f7f6"
  ax-graphite-2: "#efefed"
  ax-graphite-3: "#e2e2df"
  ax-graphite-4: "#c9c9c5"
  paper-white: "#ffffff"
  gold-paper: "#f6f3ea"
  bronze-ink: "#2a2410"
  bronze-alpha-08: "rgba(42, 36, 16, 0.08)"
  bronze-alpha-16: "rgba(42, 36, 16, 0.16)"
  bronze-alpha-35: "rgba(42, 36, 16, 0.35)"
  bronze-alpha-40: "rgba(42, 36, 16, 0.40)"
  bronze-alpha-78: "rgba(42, 36, 16, 0.78)"
  bronze-alpha-82: "rgba(42, 36, 16, 0.82)"
  graphite: "#242422"
  stone-strong: "#5c5c58"
  stone: "#8b8b86"
  gold-alpha-13: "rgba(212, 175, 55, 0.13)"
  gold-alpha-14: "rgba(212, 175, 55, 0.14)"
  gold-alpha-16: "rgba(212, 175, 55, 0.16)"
  gold-alpha-22: "rgba(212, 175, 55, 0.22)"
  gold-alpha-26: "rgba(212, 175, 55, 0.26)"
  gold-alpha-55: "rgba(212, 175, 55, 0.55)"
  white-alpha-04: "rgba(255, 255, 255, 0.04)"
  white-alpha-07: "rgba(255, 255, 255, 0.07)"
  white-alpha-14: "rgba(255, 255, 255, 0.14)"
  white-alpha-45: "rgba(255, 255, 255, 0.45)"
  white-alpha-56: "rgba(255, 255, 255, 0.56)"
  white-alpha-72: "rgba(255, 255, 255, 0.72)"
  white-alpha-74: "rgba(255, 255, 255, 0.74)"
  white-alpha-76: "rgba(255, 255, 255, 0.76)"
  white-alpha-78: "rgba(255, 255, 255, 0.78)"
  error-ink: "#a32c12"
  graphite-hover: "#171717"
  deck-gold-paper: "#f6f3ea"
  deck-graphite-mist: "#f2f1ef"
  deck-pale-bronze: "#efe9d8"
  deck-mist: "#f7f7f6"
  deck-stone: "#e9e6dd"
  deck-champagne: "#f4efe2"
  deck-ash: "#ececeb"
typography:
  display:
    fontFamily: "Satoshi, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.8vw, 56px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Satoshi, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.006em"
  label:
    fontFamily: "Satoshi, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.12em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  pill: "999px"
  hairline: "1px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "20px"
  space-6: "24px"
  container-gutter: "24px desktop / 20px mobile"
  card: "24px"
  section: "clamp(72px, 8vw, 96px)"
components:
  button-primary:
    backgroundColor: "{colors.ax-ink}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    typography: "Satoshi, 500, 14px"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    typography: "Satoshi, 500, 14px"
  button-hero:
    backgroundColor: "{colors.ax-gold-fill}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
    typography: "Satoshi, 500, 14px"
  card-sheet:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  field:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
    typography: "Satoshi, 400, 14px"
  language-selector:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.pill}"
    padding: "3px"
  faq-accordion:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    padding: "22px 0"
    typography: "Satoshi, 500, 20px"
  quote-card:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.md}"
    padding: "24px"
    typography: "Satoshi, 400, 16px"
  quote-card-active:
    backgroundColor: "{colors.ax-black}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.md}"
    padding: "24px"
  student-dossier:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.md}"
    padding: "24px"
    typography: "Satoshi, 500, 20px"
  student-stamp:
    backgroundColor: "{colors.ax-gold-fill}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
    typography: "Satoshi, 600, 11px"
  video-plate:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.md}"
    padding: "18px 20px"
    typography: "Satoshi, 500, 20px"
  course-prospectus:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.md}"
    padding: "15px 32px"
    typography: "Satoshi, 500, 18px"
  video-play-mark:
    backgroundColor: "{colors.ax-gold-fill}"
    textColor: "{colors.ax-ink}"
    rounded: "{rounded.pill}"
    padding: "48px"
    typography: "Satoshi, 600, 11px"
  dark-band:
    backgroundColor: "{colors.ax-black}"
    textColor: "{colors.white-alpha-76}"
    typography: "Satoshi, 400, 16px"
---

# Design System: Omars Hoffnung Public

## Overview

**Creative North Star: “Axiora Engineer — black, brass, and a well-set line.”**

The public site runs on the Axiora Engineer token contract: `#000000` as the base surface, `#0a0a0a` as ink, and one metal — `#d4af37` gold — as the only chromatic voice. Reading surfaces stay white so long French, English, and Arabic copy clears WCAG 2.2 AA; the metal appears as rules, corner brackets, icon wells, and reversed type on black. Satoshi carries display and interface in a single geometric family. Radii collapse to 4 / 6 / 8 px plus the pill, shadows become two quiet steps, and spacing comes off a 4 px grid with 24 px as the layout step.

The system treats density as credibility: an 11–24 px type scale with a two-step display extension, 24 px card padding, 41 px controls, and hairline strokes instead of floating sheets. The implementation lives in one stylesheet, `src/styles/swiss-brutalist.css`, whose `:root` block is the token source and whose final `AXIORA ENGINEER CONTRACT` block is the last word on surfaces and density. The admin console shares this token contract — same metal, same family, same hairlines — and differs in one documented way: it runs 14 px data text against the public 16 px body minimum, because a CMS loses a third of its rows per screen otherwise. Its reference is `DESIGN.admin.md`.

**Key Characteristics:**
- White reading surfaces; `#000000` reserved for the closing invitation and the active quote card, with the footer on the graphite canvas.
- Satoshi 500 for display, 400 for body, 600 at 11 px for labels; tight but never claustrophobic tracking.
- One metal in two registers: bright gold for decoration and reversed-on-black, deep gold (`#8a6508`) for text and links on white.
- Cards as sheets: 1 px hairline, 8 px corners, `shadow.1` at rest, `shadow.2` plus a gold hairline on hover.
- Real content and honest empty states take precedence over promotional decoration.

## Colors

White paper carries the copy, black carries the closing statements, and gold is the only accent — used where it passes contrast, never as washed-out decoration.

### Primary
- **Ax Gold** (`ax-gold` `#d4af37`): the brand metal. Rules, bars, corner brackets, icon wells, the active nav underline, and any text reversed onto black (9.9:1). Never small text on white.
- **Ax Gold Deep** (`ax-gold-deep` `#8a6508`): the accessible gold for text, links, labels, and focus rings on white (5.2:1).
- **Ax Gold Fill** (`ax-gold-fill` `#a8801c`): the gold surface that carries ink text (5.4:1) — the hero primary action and progress fills.

### Secondary
- **Ax Ink** (`ax-ink` `#0a0a0a`): body and heading text, the primary action fill, icon strokes.
- **Ax Black** (`ax-black` `#000000`): the base surface — the closing invitation and the active quote card.

### Tertiary
- **Gold washes** (`gold-alpha-13/14/16/22/26/55`, `ax-gold-wash`, `ax-gold-line`): tints, hover strokes, focus halos, hairline gold.
- **Bronze inks** (`bronze-ink`, `bronze-alpha-08/16/35/40/78/82`): text, rules, and washes on the gold-paper band.
- **Error Ink** (`error-ink` `#a32c12`): form errors with readable contrast.

### Neutral
- **Paper White** (`paper-white`): the page canvas and every sheet.
- **Graphite ramp** (`ax-graphite-1/2/3/4`): mist, hover wash, hairline, and quiet stroke.
- **Gold Paper** (`gold-paper` `#f6f3ea`): the one tinted reading band — Why Omars Hoffnung, the quote deck, and the mission sheet.
- **Graphite / Stone Strong** (`graphite` `#242422`, `stone-strong` `#5c5c58`): secondary copy (15:1) and quiet metadata (6.9:1) on white. **Stone** (`#8b8b86`) is decorative only.
- **White alphas** (`white-alpha-04/07/14/45/56/72/74/76/78`): reversed text, hairlines, and fills inside the black bands.

### Named Rules
**The Two Golds Rule.** Bright gold is decorative or reversed onto black. Any gold that is text, a link, or a focus ring on white uses `ax-gold-deep`; any gold you read *on top of* uses `ax-gold-fill` with ink. The same spec that asks for `#d4af37` asks for WCAG AA, and this is where both hold.

**The Base-Surface Rule.** Black is a statement, not a background. It appears in the closing invitation and on the active quote card. Everything read at length stays on white, graphite, or gold paper.

## Typography

**Display Font:** Satoshi (Fontshare), with Noto Sans Arabic and system sans-serif fallbacks.
**Body Font:** Satoshi, same stack.
**Label Font:** Satoshi; no separate mono face. Fraunces and Inter remain admin-only.

**Character:** Satoshi is set at 500 for display and 400 for body, with `tabular-nums` so counters and level codes align. Weight, not size, carries emphasis: the declared scale stops at 24 px and only two display steps extend it.

### Hierarchy
- **Hero display** (500, `clamp(36px, 3.8vw, 52px)`, line-height 1.06, -0.032em): ink first line, second line deep gold in real Satoshi Italic, left-aligned in the split hero. Sized so each authored line stays on one visual line at desktop.
- **Page headline** (`--sw-display-1` `clamp(32px, 4.4vw, 48px)`): inner-page introductions.
- **Section title** (500, `clamp(24px, 2.9vw, 32px)`, line-height 1.15): band entrances in ink.
- **Sub-heading** (`--sw-h3` `clamp(20px, 2.3vw, 24px)`, `--sw-h4` `clamp(18px, 1.9vw, 20px)`): card and column titles.
- **Body** (400, 16 px, line-height 1.5; prose 1.6–1.7): descriptive copy never drops below 16 px, measure 65–75ch.
- **Scale** (11 / 12 / 13 / 14 / 16 / 18 / 20 / 24 px): every UI step, from the label ramp to the largest card title. No half pixels.
- **Label** (600, 11 px, uppercase, 0.12em tracking, deep gold): kickers, eyebrows, tags, field labels, column titles.
- **Decorative exception:** the 404 code (`clamp(56px, 12vw, 96px)`), the two footer wordmark lines (`--foot-wordmark`, `clamp(58px, 10.5vw, 156px)`, 700, -0.05em, line-height 0.82; the second line instead fills its column at `min(320px, 92cqi / 4.003)`), and the Programs ordinals (`clamp(28px, 3.2vw, 40px)`) are graphics, not type, and keep their own clamps. Ordinals and the second wordmark line stay `aria-hidden`, isolated LTR where numeric, and sized so ink-on-paper still clears the 3:1 large-text bar.

### Named Rules
**The Single-Voice Rule.** Satoshi carries display and interface; Arabic stays on Noto Sans Arabic and drops tracking so joined glyphs never split.

**The Arabic-Shaping Rule.** Remove letter-spacing from Arabic runs — labels, headings, and buttons alike — while numeric counters stay isolated left-to-right.

## Layout

All public pages share one centered 1200px container (`.sw-container`, `.sw-container--narrow` at 960px, `.pk-container`) with 24px desktop gutters and 20px mobile gutters; the footer colophon is the one deliberate break-out, bleeding its two wordmark lines to the viewport edges. Landing sections share one rhythm, `clamp(72px, 8vw, 96px)` — three to four times the 24px step. Cards pad at 24px, grids gap at 24px, controls sit at 41px, and descriptive copy is 16px minimum. The landing is verified at 375, 768, 1024, and 1440px in French, English, and Arabic RTL.

**The section model.** Every page is a list of registered sections, not a fixed source order. The registry defines the authored order; the operator can reorder the movable sections and hide any non-required one from **Pages** in the console. The opening banner and closing invitation are pinned and cannot move or hide, and required sections always render. Section ids, heading ids and root classes are stable through a reorder, so CSS, GSAP beats, keyboard order and `aria-labelledby` keep working. DOM order is the only order — no CSS `order:` is used. The video testimonial bands are the one exception to "all sections render": they render only when an entry carries a real `youtubeId`, so demo identities never appear to visitors as real testimonials.

The Programs band sits on the graphite canvas (`ax-graphite-1`) so the white cards read as sheets laid on a desk. Its header is a left-aligned two-tone title — ink lead, deep-gold last word — with a small gold chevron centred on the row, and no eyebrow. Cards run two to a row at 24px: bold 20px title inline-start, a 28–40px tabular ordinal in deep gold at the inline end, 16px body under it, and a deep-gold text link pinned to the bottom. The third offering spans both columns rather than leaving a hole in the grid.

The Your journey band is the editorial exception: offset copy beside a 4:3 image, then a centered subheading and four alternating image/content rows (image right, then left), each with a numbered label, title, and description. It stays on white and stacks at 900px.

The About Omars block pairs a gold-ruled, two-tone header with a gold-paper mission sheet (top gold corner brackets) and a 2×2 white difference grid: 42px pale-gold icon wells, 8px card corners, and 16px body copy. It occupies the space of the former intro/mission and three-value blocks so the landing never repeats the same stance twice.

The Why Omars Hoffnung manifesto is the tinted band: gold paper with a faint gold glow top-right, a gold-ruled two-tone heading, a numbered list with gold leading rules, and a bordered “at a glance” panel with gold corner brackets. Bronze ink carries headings, stone-strong carries body, and panel values stay high-contrast. It runs a deliberately tighter rhythm than the rest of the landing — `clamp(48px, 6vw, 72px)` band padding, 12–16px list rows, and 10px panel rows — so the six reasons and the panel finish within about 30px of each other instead of one column trailing. It stacks at 900px; mobile tightens the list grid to 2px / 28px / 1fr.

Courses, About, Stories, Testimonials, Team, Blog, article, and Contact pages follow the same contract. Editorial narrow columns use `.sw-container--narrow` at 960px; the blog article sits in an 860px reading column with an 820px title measure and a full-width share strip. Contact pairs a hairline form card with a sticky contact panel on desktop and stacks them at 900px and below. Interior heroes keep the kicker beside the title on desktop and move it beneath at 900px. At 673–875px, two-column grids centre an odd final card instead of orphaning it.

At 1080px, broad columns collapse; the contact layout and journey intro stack at 900px, and journey rows keep alternating at tablet before stacking at 640px. At 960px, navigation becomes a keyboard-operable drawer and the hero slide controls centre; at 640px, cards and grids become one column, hero actions fill the width, and labels move below their headings. Arabic mirrors the layout through `dir="rtl"` and logical properties.

Above 1600px the shared measure widens — `.sw-container` to 1400px, `.pk-container` to 1360px, and the floating nav pill to 1444px so its 22px of internal padding still puts the brand on the same left edge as the headline (measured 256 against 255 at 1920). The grid widens as a whole rather than the hero alone, because one shared left edge is what makes the column read as deliberate; below 1600px nothing moves.

## Elevation & Depth

Depth is quiet: two shadow steps plus hairlines. Sheets rest on a 1px graphite stroke with `shadow.1`; hover or active state adds `shadow.2` and a gold hairline. Blur stays reserved for the frosted nav and the mobile drawer.

### Shadow Vocabulary
- **shadow.1** (`0 1px 2px rgba(10,10,10,.06), 0 1px 3px rgba(10,10,10,.04)`): resting cards, the nav pill, the hero bar.
- **shadow.2** (`0 4px 12px -4px rgba(10,10,10,.12), 0 2px 4px -2px rgba(10,10,10,.06)`): hover, the active quote card, popovers.
- **Device** (`0 24px 48px -24px rgba(0,0,0,.35)`): phone and overlay imagery only.

### Named Rules
**The Two-Step Rule.** Only `shadow.1` and `shadow.2` exist. Long-spread 100px lifts are retired; when a surface needs separation, it gets a hairline first.

## Shapes

Radii come from one ladder: 4px (`--sw-radius-xs`) for chips and small marks, 6px (`--sw-radius-sm`) for icon wells and fields, 8px (`--sw-radius-md`) for every card, sheet, media frame, and article plate, and the pill (999px) for actions, the nav, tag pills, and the hero slide bar. Circles stay circles.

## Components

### Buttons
- **Shape:** pill, 41px minimum height, `10px 20px` padding, Satoshi 500 at 14px.
- **Primary:** ink fill, white label; hover flips to gold-fill with ink text and lifts 1px.
- **Secondary / ghost:** transparent with a 1px ink stroke and ink text; hover fills ink.
- **Hero primary:** gold-fill with ink text over the photograph, deep-gold hover — the one place the metal is a surface.
- **On black bands:** white fill with ink text; ghost keeps a white hairline. Hover goes gold-fill.
- **Focus:** 2px deep-gold outline (bright gold inside black bands); never remove keyboard focus styling.

### Chips
- **Style:** pill with a hairline stroke and ink text; 11px uppercase labels in deep gold.
- **State:** slide labels and category metadata stay factual and are never invented proof.

### Cards / Containers
- **Corner Style:** 8px sheets, 8px media plates.
- **Background:** white for every sheet; gold paper for the Why band, the deck, and the mission sheet.
- **Shadow Strategy:** 1px hairline plus `shadow.1`; hover swaps the stroke to `ax-gold-line` and lifts to `shadow.2`.
- **Internal Padding:** 24px, reduced naturally on small screens.
- **Media Plate:** the classroom photograph sits in a 4:3 frame with `object-fit: cover` and a 40% vertical focal point, so portrait source files never outgrow the copy beside them; the explicit ratio also reserves the box before the image loads.

### Student Dossier
- **Anatomy:** the student cards on `/stories` are filed entries, not photo cards. A portrait band takes the inline-start third of the card (min 160px, 34%), the typeset entry takes the rest: name in Satoshi 500 at 20px, the path line in 13px stone-strong ruled off by a hairline, the learner's own words in 16px italic, and a deep-gold "Omars Hoffnung Journey" link pinned to the bottom. The band stays narrow at every width — 104px on phones — so a face reads as a person, never as a poster.
- **Material:** white sheet, 1px graphite hairline, 8px corners, `shadow.1`; hover lifts 3px, adds `shadow.2` and a gold hairline. The only metal on the card is the path stamp — an 11px gold-fill pill with ink text riding the band's trailing corner, which moves into the entry as its first label when the band is too narrow to hold it.
- **Grid:** two entries per row at desktop, one per row below 1000px (capped at 640px and centred). There is no filter: the register shows every journey the school has published, and an empty register says so in words rather than showing a blank grid.
- **Language:** Arabic mirrors the band to the trailing side, drops the stamp's tracking, and sets the quote upright with an underline since Arabic has no italic.
- **Where:** `src/pages/public/StoriesPage.tsx` with `.pk-student-*` in `swiss-brutalist.css`; the entry opens the learner-journey dialog, which stays as it was.

### Video Plates
- **Anatomy:** the video-testimonial band (homepage and `/testimonials`) is four portrait plates on the graphite canvas, so the white sheets read as plates laid on a desk. Each plate carries a 4:5 still with a quiet scrim, a 48px gold-fill play mark in the trailing corner — clear of the face — and the learner's name in 20px over a deep-gold level label on the sheet below. The band is hairlined at both edges; the heading is a plain 44px title with the subtitle under it and no eyebrow.
- **Behaviour:** clicking a plate opens the video dialog on the black base surface with a gold badge and a gold WhatsApp action; the dialog closes on Escape, on scrim click, and on the close control. Until the school publishes a real clip, the dialog shows the honest "coming soon" note instead of a fake player.
- **Responsive:** four plates per row, two at 992px, and on phones the plate turns into a row — a 132px still beside the name — so the card stays compact and the face stays a face.
- **Where:** `src/data/videoTestimonials.ts` with `.pk-video-*` in `swiss-brutalist.css`; the markup is shared by `src/pages/public/TestimonialsPage.tsx` and `src/pages/public/HomePage.tsx`.

### Inputs / Fields
- **Style:** white fields, 1px hairline, 6px corners, 41px minimum height, 14px text.
- **Focus:** deep-gold border with a 3px `gold-alpha-22` halo.
- **Error / Success:** error ink identifies invalid input; success sits in a hairline sheet with a gold check.

### Contact Form
- **Layout:** a bar-led title with a 1px gold rule, a two-column field grid (name/email, phone/subject), a full-width message, attachment and consent, then a full-width ink submit. The right column carries contact details, a hairline, and the quick-response note. The whole form lives in `src/components/ui/ContactForm.tsx`, shared with the contact drawer.
- **Labels:** 11px uppercase with 0.12em tracking and a bronze asterisk on required fields; Arabic drops the tracking through the shared RTL list. Phone and email values stay isolated LTR so bidi never reorders them.
- **Rhythm:** the form and the information column share the standard section padding; the layout collapses to one column at 1080px and the field grid at 640px.
- **Where:** `src/pages/public/ContactPage.tsx` with `.sw-form-section*` and `.sw-contact-detail*` in `swiss-brutalist.css`.

### Contact Drawer
- **Trigger:** the footer's gold block is a button, not a link — it opens the same form in a panel over the page so the visitor never leaves the page they are on. The colophon bar keeps a real `/contact` link for anyone who wants the full page.
- **Composition:** a scrim (`rgba(10,10,10,.58)`) with a `min(520px, 100%)` panel pinned to the inline end (the inline start in Arabic, full width at 640px). Inside: a `CLOSE ×` control, the form title in 24–32px uppercase Satoshi, the intro, a quick call / WhatsApp row over a hairline, then the shared `ContactForm` on one column and a full-width gold submit.
- **Material:** the base surface again — the panel re-declares the band tokens (`--sw-ink` white, hairlines and fills as white alphas, labels in bright gold) so the page form's classes render unchanged on black. Gold submit is `ax-gold-fill` under ink (5.4:1).
- **Behaviour:** Escape and scrim click close it, the body scroll locks while it is open, focus moves to the close control on open and returns to the trigger on close, and the panel is unmounted when closed. Field ids are prefixed (`drawer-*` vs `contact-*`) so the drawer and the page form never collide.
- **Layering:** the drawer sits at z-index 120, above the fixed nav at 100 — the only surfaces above it are toasts, if any are added.
- **Where:** `src/components/ui/ContactDrawer.tsx` with `src/components/ui/ContactForm.tsx` (shared by `ContactPage`), styled by the `CONTACT DRAWER` block in `swiss-brutalist.css`.

### Footer
- **Composition:** a colophon in three moves. The band breaks out of the 1200px container (`clamp(20px, 4.5vw, 64px)` inset, capped at 2200px) so the wordmarks reach the viewport edges; the information strip keeps the centred 1200px reading column. A masthead carries the first word of the site name as a full-bleed wordmark beside a classroom photo plate and a right-aligned vertical page rail (levels, school, team, stories, blog). A hairline strip then holds three columns: the tagline with its first sentence in ink and the rest in stone above the newsletter capture, the phone in bold ink over the address and the honest hours note, and the social row set as plain text links. Below a second hairline, a gold contact **button** (it opens the contact drawer rather than navigating) sits on the line with the rest of the site name as the second giant wordmark — sized by container query (`min(320px, 92cqi / 4.003)`, aligned to the inline end) so it always finishes flush with the edge — and the colophon bar closes with copyright, the school note, and two links.
- **Material:** the graphite canvas (`ax-graphite-1`) with ink type and `sw-border` hairlines, so the black invitation band above stays the page's closing statement. The gold block is `ax-gold-fill` under ink text (5.4:1) and deepens on hover.
- **Behaviour:** the wordmark splits the admin-editable site name at the first space and degrades to one line when there is no space; the second line is decorative and hidden from assistive tech. Newsletter validation, consent, status, and the local-only demo note are unchanged.
- **Fit:** the band is tuned so both wordmark lines land in a single viewport — the head-to-tail span is ~620px against a 784px footer, so no scrolling is needed to read the brand. - **Responsive:** three masthead columns on desktop (wordmark, plate at 30%, rail), the plate drops and the wordmark caps at 132px below 1080px, the strip becomes two columns then one at 640px, the closing stacks with the gold block first, and the wordmarks shrink to 42–72px and wrap.
- **Where:** `src/components/layout/SwissFooter.tsx` with the `FOOTER COLOPHON` block in `swiss-brutalist.css`.

### Visit the Center
- **Composition:** a campus tag, location heading, copy and two actions on the left; a white hairline card on the right carries address, phone, hours note, and WhatsApp link.
- **Content:** address, phone, map URL, Instagram/WhatsApp and city come from `siteSettings`; the hours row stays "contact the center" until the school confirms real opening hours. No invented hours and no map embed.
- **Where:** `.sw-visit*` in `swiss-brutalist.css`, rendered by `HomePage` between the quote deck and the FAQ.

### Navigation
- **Desktop:** a floating pill that is fully transparent over the hero (no fill, no border, no blur) and frosts to 62% white with a 16px blur, hairline and `shadow.1` once the page scrolls under it, so it never covers the page it floats on. Graphite links, ink active state, and a 2px gold underline on the active route. Inner pages start frosted.
- **Mobile:** a paper dialog drawer with Escape close, focus return, scroll lock, and a language switch inside the drawer.
- **Language:** fr/en/ar selector uses a pill group; the active language sits on ink. Arabic sets document direction and keeps joined text free of tracking.

### FAQ Accordion
- **Behavior:** a single-open, collapsible disclosure built on Radix Accordion. The open answer's height springs without overshoot, content settles in from a 6px offset out of a 2px blur, and the chevron rotates on a snappy spring; a toggle mid-flight retargets instead of restarting.
- **Style:** a bar-led heading over one full-width list on white — heading and rows share the same centred 720px measure, and the 1px gold bar is the only decoration. Satoshi 500 questions sit over hairlines with ink chevrons; answers in graphite capped at 62–68ch.
- **Sizes:** `md` for in-page FAQ lists (20px questions); page-level FAQs use a 32px heading, 20px questions, 68px rows, and 16px answers, with the first render fully closed (seven questions on home and courses).
- **Accessibility:** Radix wires `aria-expanded`/`aria-controls` and heading semantics; closed panels leave the accessibility tree once collapsed; reduced motion applies the same end states in one step.
- **Where:** `src/components/ui/SwissAccordion.tsx` with `.sw-acc` styles in `swiss-brutalist.css` and shared presets in `src/lib/motionTokens.ts`.

### About Introduction
- **Composition:** a centred sequence — the section kicker between two short rules, a statement, and a lead paragraph — followed by the school's mission in a bracketed card. This is the one sanctioned above-heading kicker: it names the school's own introduction rather than decorating a heading.
- **Mission card:** a white sheet with a 1px gold-deep frame, 8px corners, and gold corner brackets that straddle the frame at all four corners; a centred 24px title in ink above a graphite paragraph capped at 560px.
- **Rhythm:** the lead stays within 620px and the card at 760px, entering below the lead on the standard section padding. The section is static — no authored motion — like its neighbouring bands.
- **Where:** `.sw-about*` in `swiss-brutalist.css`, rendered from the existing `about` / `home.about` strings in all three languages. Arabic drops the kicker tracking through the shared RTL list.

### Method Band
- **Composition:** a bar-led heading on white — a 1px gold rule holds the title, with the process description below it — followed by the real steps as a numbered list. The accent word is retired; the heading stays one ink tone.
- **Steps:** ink tabular numbers in a 64px lead column; 24px step titles over graphite descriptions capped near 56ch, with hairlines running under the text column only, closing after the last step.
- **Rhythm:** heading and list share a centred 720px measure on the standard section padding. Static, like the About introduction.
- **Where:** `.sw-process*` and `.pk-process*` in `swiss-brutalist.css` with `SwissAccentTitle` (`src/components/ui/SwissAccentTitle.tsx`); the homepage renders four steps from the school's own process, the courses page its three method steps, all from existing copy.

### Programs Band
- **Composition:** a graphite canvas (`ax-graphite-1`) holding a two-tone title with a centred gold chevron, then a two-column grid of white sheets. No icon wells and no tinted card: the ordinal does the visual work.
- **Card anatomy:** 24px padding, 1px hairline, 8px corners, `shadow.1`; 20px/500 title inline-start opposite a 28–40px tabular ordinal in deep gold, 16px body capped near 68ch, and a deep-gold text link with an RTL-aware arrow pinned to the bottom. Hover swaps the stroke to `ax-gold-line` and lifts to `shadow.2`.
- **Content:** the three real offerings only — courses A1→B2, exam preparation, guidance & orientation. The third spans both columns because a fourth service has not been approved; nothing is invented to balance the grid.
- **Where:** `.pk-services*` and `.pk-service-card*` in `swiss-brutalist.css`, rendered by `HomePage` from `home.service1–3` in all three languages.

### Course Prospectus
- **Header:** the section title is a two-tone line (ink lead, deep-gold italic accent) with a single 64px gold printer's rule between it and the deck — the one line under the heading, and the only decoration the band gets. Below it, the A1→B2 rail stays a pill selector: the active level is an ink fill with white text, the rest ink on hairline, and the badge line never wraps.
- **Anatomy:** the level sheet is one white surface, 8px corners, hairline, `shadow.1`, capped at a 550px-tall band on desktop so the whole section still resolves inside one screen. A head row carries the level badge, the level title and what the level is for; then four **ruled spec rows** — Certification, Duration, Schedule, Guarantees — each a three-column line (11px deep-gold label · 18px value · muted note) separated by a 1px rule; then a mist footer band with the price (32px tabular figure, period, note) on one side and the single gold-fill booking action on the other. The old asymmetric split panel, its nested price card and its 2×2 icon-well modules are retired.
- **Content:** the school's own figures only — certification, duration, schedule, price, guarantees, and the level's own outcome sentence. Nothing is rounded, averaged, or invented; a level with no published price says so.
- **Behavior:** switching the level on the rail rewrites the sheet (title, outcome, every row, the price and the `/contact?level=` link). Rows stack to label-over-value at 860px and the price footer stacks below 600px; Arabic mirrors the sheet and drops the label tracking.
- **Where:** `src/pages/public/HomePage.tsx` with `.pk-course-info*`, `.pk-course-ledger*` and `.pk-ledger-row*` in `swiss-brutalist.css`; the copy lives in `src/data/landingCourseDetails.ts` in fr/en/ar.

### Quote Deck
- **Behavior:** published learner quotes sit in a hand-of-cards coverflow. Arrows wrap in both directions, side cards can be clicked to come forward, and Arabic mirrors the fan, button order, and chevron glyphs. The deck exists only when the school has published records (or, locally, the labelled example preview) — otherwise the band keeps its honest "coming soon" state.
- **Style:** the deck sits on gold paper. Cards take seven tints from the gold/graphite ramp (`deck-*`) with 8px corners and hairline strokes; the **active card flips to `#000000`** with white quote text, a gold hairline, and `shadow.2`. Card opacity falls with distance (1 / 0.9 / 0.6 / 0.32) and the text inside every non-active card fades to 0.5, so the hand keeps its shape but only the top card is readable — three slivers of half-sentences would otherwise collide along the overlap. Quote and attribution sit together in the vertical centre of the card, not at opposite ends. The copy carries its own quotation marks per language (French and Arabic `« »`, English `“ ”`); CSS adds none, because doubling them was visible on every card.
- **Deck geometry:** a 400px card (`min(400px, 80vw)`) over a `clamp(264px, 21vw, 304px)` stage capped at 1060px inside a 1240px band. Seven cards fan from the active one: each step moves 104px sideways, tilts 6.5°, dips 10px, and scales 5% down, with cards beyond ±3 hidden. The 56px round arrows are `position: relative; z-index: 20` — above the fan in the stacking order, so an outer card can never cover one and steal its click — and wear the band's own paper (`--sw-sage-pale`) rather than white. At 720px and below the wrapper wraps: the stage takes the full row and the two arrows drop to a centred pair underneath, while the fan closes to 22px steps at 3° with cards beyond ±2 hidden. `useNarrowDeck()` reads the same 720px query so the geometry and the layout never disagree.
- **Where:** `.sw-fan*`, `.pk-fan-card*`, and `.pk-nav-btn` in `swiss-brutalist.css`, rendered by the homepage from admin-published testimonial records; reduced motion removes the transitions and keeps the end states. In local development only, the seeded example drafts fill the deck behind a visible "unpublished examples" label so the layout can be reviewed; production builds never take that branch.
- **Motion constraint:** the reveal beat targets `.pk-testimonials .sw-fan-stage`, never `.pk-fan-card`. `rise()` writes inline `opacity` and `transform`, and React already owns both of those on every card to draw the fan — animating the cards themselves put GSAP and React in charge of the same `style` attribute, and the deck shipped as seven fully-opaque cards flat in a pile. One object rises; the fan inside it stays React's.

### Photo-led Hero
The hero is ink on paper with the photograph dissolving into it. The left column carries the promise: an 11px tracked kicker in stone (`content.home.kicker`, editable), then a two-tone display headline (`clamp(36px, 3.8vw, 52px)`) whose first line is ink and whose second is **real Satoshi Italic** in deep gold — the italic weights are requested explicitly because `font-synthesis: none` would otherwise render a fake slant, and Arabic switches the accent line back to upright since Satoshi's italic carries no Arabic glyphs. 18px graphite body with one phrase underlined in gold, then two pill actions: a gold-fill primary with ink text and a gold-outline secondary with deep-gold text. Under the copy sits the only slide control: the two prev/next arrows, left-aligned and unframed — no numbered tabs, no progress rows, no counter.

The photograph is not a card. It has no border, no radius, no shadow and no corner plates: it is absolutely anchored to the trailing and bottom edges and feathered by two masks — the container fades horizontally toward the copy (`--hero-feather`, flipped by `dir`), the image fades at both its own ends so the top edge never reads as a hard cut. The horizontal ramp is deliberately **short**: solid to 58% of the box, half-density at 78%, gone by 94%. A long tail (the earlier 36%→76%) pushes the legible image half a viewport away from the end of the headline and the fold reads as an empty band — measured, the gap is ~100px at 1920 and ~40px at 1280. The text column is sized so each authored headline line lands on exactly one visual line at desktop, verified per slide and per language; on mobile the columns stack copy-first and the same dissolve turns vertical, the photo a full-bleed band that lets go at its foot. The prev/next arrows sit under the copy as one control cluster — 40px desktop, 44px mobile — rather than floating over it. The slide panel keeps an accessible name via its photo label, and the copy becomes a polite live region as soon as the visitor takes over from autoplay. Four hairline fact cards follow in their own band.

Contrast is measured against the photograph's own pixels blended through the masks, not assumed: the headline clears 3:1 as large text and the body and kicker clear 4.5:1 in all three languages, because the copy sits where the mask has already dropped the image below useful density.

### Metrics Band
Directly under the hero, before the fact cards: four typographic numerals on paper — no cards, no icons. Satoshi display at `clamp(42px, 5vw, 68px)` in **deep gold** with tabular figures, the suffix (`+`, `%`) in the brighter gold fill, a 32px gold rule that draws across when the count finishes, and an 11px tracked stone label (tracking resets for Arabic). The figures stay **verifiable**: 4+ levels offered (A1–B2), 6+ guides actually published, 3+ site languages — the "+" reads "and counting", never an inflated total — and 100% human guidance, which restates the school's published promise for every learner rather than an outcome statistic. Enrollment or success figures stay out until the school approves real ones. Every value, suffix and label is console-editable (`l.metrics.items.*`, section "Chiffres clés / Key numbers").

The count-up is an enhancement, never a gate: final values render by default, a layout effect resets numeric values to zero before paint, and one IntersectionObserver (threshold 0.3, fires once) runs a 1500ms ease-out-expo count with a 130ms stagger, writing `textContent` directly — no per-frame React renders. Non-numeric operator values show as-is; reduced motion gets final values and full rules with no counting state; ≤720px the grid becomes 2×2.

### Motion
Transitions run on four tokens: 150ms (press, focus), 200ms (hover, colour), 300ms (nav, disclosure), 500ms (reveal, card flip). Easing is exponential out (`--sw-ease-snappy`, `--sw-ease-reveal`) — no bounce. The hero's scroll-scrubbed line reveal and the 6.5s slide progress keep their own timeline because they are scrubbed, not transitioned. Every authored motion has a `prefers-reduced-motion` end state.

The whole public site runs as one scroll world (mode 3: HTML / data / type). `src/lib/scrollRuntime.ts` is mounted by the site shell, so every route shares one Lenis instance on the GSAP ticker (`lagSmoothing(0)`, synced to `ScrollTrigger.update`), one conductor, and one footer payoff. The document wheel is never hijacked: native reversible scrolling, keyboard focus and reading order are untouched. The conductor is a 2px gold spine fixed to the inline-start edge, scrubbed 0→1 across the shell; it appears only at ≥1000px, where there is margin to spend. `src/lib/scrollGrammar.ts` holds the shared vocabulary — `rise`, `slideBehind` — and every page beat is authored in `src/lib/scrollWorld.ts` (landing) or `src/lib/pageBeats.ts` (the other routes).

**Landing beats, in order:** the hero copy and photo plate separate as you leave (plate `yPercent: -5`, copy `y: 64` fading to 0.25); fact cards, program cards, visit, quotes, questions and the invitation rise on the shared reveal (`y` 14–22px, `power3.out`, batched so a row moves as one beat, given back on scroll up); each program ordinal slides in from the leading edge (`x: ±16`, direction-aware); the at-a-glance column pins at `top: 104px` while the six reasons pass and its right-edge rail fills 0→1; the photo plates drift at two speeds (±34px).

**Every other route opens the same way** — the page-hero title and lead fade to 0.4 as its plate drifts up, each band header rises before its contents, the closing invitation arrives last — then plays one signature drawn from that page's own content:

| Route | Signature beat |
| --- | --- |
| /about | the story split rises as a pair — text column, then its plate; values and campus cards follow |
| /courses | each level code stamps in behind its course card, and the three method numbers do the same |
| /stories | story cards rise, then the place label slides in from the leading edge |
| /team | roster cards rise and the avatar plates settle from `scale: 0.96` |
| /testimonials | review cards rise as a batched deck |
| /blog | the grid rises; the toolbar is a control and does not move |
| /blog/:slug | the conductor becomes a reading meter, and the prose never moves |
| /contact | methods slide in from the leading edge and the hours panel rises; the form is untouched |

**Motion is calibrated to the register.** The landing persuades and gets the richest choreography. An article is read, so its paragraphs stay put — a paragraph that fades up as the reader scrolls back for one more line is an interruption, not an effect; only its share row and the related cards move. The contact page is a task, so nothing animates between the field labels and the submit button. The 404 gets no beats at all.

The pinned summary keeps its own facts. Its rows are never highlighted against the reason list, because the six at-a-glance data points do not pair one-to-one with the six reasons — a correspondence the copy cannot support. Position is scored by the rail alone.

Reduced motion returns every route to ordinary document flow: the runtime exits before Lenis, the conductor or any beat is constructed, the spine and rails are hidden, the panel un-stickies, and no initial state is ever set in CSS, so content is visible without JavaScript. The same fallback holds below 1000px, where the conductor and stage are off but the reveals still run. A route swap re-measures the whole page from a mutation observer on the main container, because the outgoing page finishes its exit pass before the incoming one exists.

### Browser Surfaces
Text selection uses a 26% gold wash with ink text; the caret is deep gold; scrollbars sit on the graphite ramp. Focus rings are 2px deep gold on light surfaces and bright gold inside the black bands. Reduced-motion preferences disable the site's authored motion without hiding content or controls.

## Do's and Don'ts

### Do:
- **Do** keep reading surfaces white or gold paper, with `swiss-brutalist.css` as the single public stylesheet.
- **Do** use deep gold for any gold text, link, or focus ring on white, and gold-fill for any gold surface under ink.
- **Do** reserve `#000000` for the closing invitation and the active quote card; the footer sits on the graphite canvas.
- **Do** keep body copy at 16px minimum, labels at 11px uppercase, and controls at 41px.
- **Do** use 8px card corners with a hairline plus `shadow.1`, lifting to `shadow.2` with a gold hairline on hover.
- **Do** build spacing from the 4px grid with 24px as the layout step; section rhythm is three to four of those steps.
- **Do** use the Arabic Noto stack, RTL-aware alignment, and zero tracking on Arabic text.
- **Do** respect reduced motion and preserve visible keyboard focus.

### Don't:
- **Don't** reintroduce violet, the pastel quote tints, Fraunces on the public site, or long-spread 100px shadows.
- **Don't** set text in bright `#d4af37` gold on white — it reads at 2.1:1 and fails AA.
- **Don't** use card radii above 8px except pills, circles, and the nav.
- **Don't** invent one-off spacing or half-pixel type sizes; snap to the scale.
- **Don't** put a decorative eyebrow above every section — the 11px label is a system, not a stamp.
- **Don't** use stone (`#8b8b86`) for real text.
- **Don't** add invented figures, learner identities, or testimonials to visual states.
- **Don't** give a section its own animation stack; one conductor (the spine) and one reveal grammar drive the landing route.
- **Don't** gate content visibility on a JS-set class. Initial states belong to GSAP at runtime, never to CSS.
