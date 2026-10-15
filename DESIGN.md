---
name: Omars Hoffnung Public
description: Warm-paper Oura design system for the school's public learning site.
colors:
  action-blue: "#2a72de"
  action-blue-strong: "#1f5ec2"
  warm-paper: "#f7f1e8"
  sheet-white: "#ffffff"
  ink: "#1c1b1a"
  stone: "#4a4741"
  quiet-ink: "#716d66"
  hairline: "#e1dcd3"
  field-stroke: "#dcd6ca"
  silver: "#cccac7"
  sage: "#849671"
  sage-pale: "#ced4b8"
  forest: "#224228"
  ochre: "#bc924c"
  gold: "#af751b"
  gold-pale: "#ddbe78"
  clay: "#6b443d"
  espresso: "#39221e"
  espresso-hover: "#4a2c26"
  error-ink: "#b93215"
typography:
  display:
    fontFamily: "Fraunces, Noto Serif Arabic, Georgia, serif"
    fontSize: "clamp(34px, 6vw, 84px)"
    fontWeight: 300
    lineHeight: 1.07
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.14em"
rounded:
  pill: "9999px"
  card: "24px"
  field: "12px"
  hairline: "1px"
  micro: "5px"
  mini: "7px"
  compact: "8px"
  control-compact: "10px"
  inset: "14px"
  artwork: "16px"
  icon-well: "18px"
  compact-frame: "20px"
spacing:
  container-gutter: "24px desktop / 20px mobile"
  element: "14px"
  card: "28px"
  section: "clamp(72px, 9vw, 120px)"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.sheet-white}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
    typography: "Inter, 600, 14px"
  button-secondary:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "14px 26px"
    typography: "Inter, 600, 14px"
  card-sheet:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "28px"
  field:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 14px"
    typography: "Inter, 400, 14.5px"
  language-selector:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.stone}"
    rounded: "{rounded.pill}"
    padding: "3px"
  hero-slide-tag:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "7px 16px"
---

# Design System: Omars Hoffnung Public

## Overview

**Creative North Star: “The school as a warm printed brochure, kept alive.”**

The public site is a welcoming front door for learners and families: classroom photography, warm paper, hairline structure, and composed Fraunces headlines. It shares the admin's Oura palette and typography while keeping a distinct public rhythm—editorial, image-led, and built around the next practical step. The fixed light palette is not a theme toggle; espresso and sage are material bands within the same paper world.

The system treats clarity as hospitality. One decisive blue action leads each moment, while earth tones carry section bands and meaningful states. French, English, and Arabic are first-class; Arabic uses Noto fallbacks and drops tracking where needed to preserve joined glyphs. The public implementation lives in one stylesheet, `src/styles/swiss-brutalist.css`; the admin-specific reference remains `DESIGN.admin.md`.

**Key Characteristics:**
- Cream paper, white sheets, warm hairlines, and quiet ink.
- Fraunces display paired with Inter UI and Noto Arabic fallbacks.
- Blue is reserved for the next step; sage, forest, ochre, clay, and espresso carry the supporting voice.
- Hairlines and tonal surfaces do the work of depth; cards do not stack border and shadow.
- Real content and honest empty states take precedence over promotional decoration.

## Colors

Warm paper and white sheets form the ground; a single action blue is carried by restrained sage, forest, ochre, clay, and espresso earth ramps.

### Primary
- **Oura Action Blue** (`action-blue`): the clear next-step button, active focus treatment, and caret.
- **Blue Strong** (`action-blue-strong`): the hover state for the primary action.

### Secondary
- **Sage** (`sage`) and **Pale Sage** (`sage-pale`): positive signals, soft selection, and the closing invitation band.
- **Forest** (`forest`): readable ink on pale sage surfaces.

### Tertiary
- **Ochre** (`ochre`), **Gold** (`gold`), and **Pale Gold** (`gold-pale`): warm state accents and supporting details.
- **Clay** (`clay`): restrained warm emphasis.
- **Espresso** (`espresso`): the dark material for method and footer bands; it is not a separate dark theme.
- **Espresso Action Hover** (`espresso-hover`): the invitation's espresso button hover.
- **Error Ink** (`error-ink`): form errors with readable contrast.

### Neutral
- **Warm Paper** (`warm-paper`) is the page canvas; **White Sheet** (`sheet-white`) lifts cards and fields.
- **Warm Ink** (`ink`) carries headings and body copy; **Stone** (`stone`) carries secondary content.
- **Quiet Ink** (`quiet-ink`) is for quiet text that still meets AA contrast on paper and white.
- **Warm Hairline** (`hairline`), **Field Stroke** (`field-stroke`), and **Silver** (`silver`) separate surfaces without harsh rules.

### Named Rules
**The One Blue Door Rule.** Use blue for the decisive next step and focus; earth ramps carry the rest of the interface.

**The Paper-and-Earth Rule.** Keep the public world light and warm. Espresso is a page band, not permission to introduce a dark theme.

## Typography

**Display Font:** Fraunces 300, with Noto Serif Arabic, Georgia, and serif fallbacks.  
**Body Font:** Inter, with Noto Sans Arabic and system sans-serif fallbacks.  
**Label Font:** Inter; no separate mono face.

**Character:** Fraunces supplies a human, editorial voice; Inter keeps navigation, forms, and details practical. Italic Fraunces is an accent in display copy, not a second system.

### Hierarchy
- **Hero display** (300, `clamp(40px, 6vw, 84px)` desktop; `clamp(34px, 9vw, 46px)` mobile, line-height 1.07): the photo-led home promise.
- **Page headline** (300, `clamp(38px, 5.4vw, 72px)`, line-height 1.06): inner-page introductions.
- **Section title** (300, `clamp(30px, 3.8vw, 50px)`, line-height 1.1): section entrances and editorial bands.
- **Body** (400, 15–17px, line-height 1.6–1.75): readable guidance; paragraph measure is constrained by the content column rather than stretched edge to edge.
- **Label** (600, 10.5–11px, uppercase, up to 0.16em tracking): real categories, slide state, and metadata—not a decorative line above a heading.
- **Supporting UI sizes** (12px, 12.5px, 13px, 13.5px, 14px, 14.5px, 15px, 17px, 17.5px, 18px, 19px, 20px, 21px, 22px, 24px, 26px, 28px, 30px, 32px, 36px, 38px, 40px, 42px, 46px, 90px): observed component, metadata, and editorial sizes used by the existing public and shared UI.

### Named Rules
**The Dual-Voice Rule.** Fraunces carries display; Inter carries interface. Keep Arabic on Noto Sans Arabic and Noto Serif Arabic fallbacks.

**The Arabic-Shaping Rule.** Remove letter-spacing from Arabic runs; never let Latin micro-label tracking split joined Arabic glyphs.

## Layout

The public pages use centered containers up to 1240px (`.sw-container`) and 1200px (`.pk-container`), with 24px desktop gutters and 20px mobile gutters. Sections breathe with `clamp(72px, 9vw, 120px)` vertical padding; compact groups use 8–16px gaps, while separate content groups use 24px or more.

At 1080px, multi-column content and contact layouts collapse; at 960px, navigation becomes a keyboard-operable drawer and the hero slide controls stack; at 640px, cards and section grids become one column, hero actions fill the available width, and labels move below their headings where needed. The page remains light in every viewport. Arabic mirrors the layout through `dir="rtl"` and logical alignment while numeric counters remain isolated left-to-right.

## Elevation & Depth

Depth is tonal first: paper canvas, white sheets, hairline borders, and espresso or sage bands. Cards use a hairline **or** a shadow, never both; the fan cards keep their border and no longer cast a shadow. Soft shadow is reserved for the mobile drawer, and blur is reserved for the frosted navigation and slide controls where it separates live controls from photography.

### Shadow Vocabulary
- **Mobile drawer** (`-24px 0 60px -32px rgb(28 27 26 / 55%)`): soft separation from the scrim while the dialog is open.
- **Hero type lift** (`0 2px 24px rgba(247, 241, 232, 0.92), 0 0 4px rgba(247, 241, 232, 0.8)`): protects the display copy over the hero image; not a card shadow.

### Named Rules
**The Hairline-or-Shadow Rule.** A sheet keeps its border or its elevation, never both.

## Shapes

Content sheets and image frames use 24px corners; form fields use 12px corners. Buttons, language controls, tags, and slide-control surfaces use pill shapes (`9999px`). Hairlines are warm and 1px; photographs crop inside their frame rather than receiving decorative overlays or nested cards.

The shared UI also contains specialized small corners at 5px, 7px, 8px, 10px, 14px, 16px, 18px, and 20px; use these only for the existing compact wells, controls, and image details that establish them.

## Components

### Buttons
- **Shape:** full pill (`9999px`); Inter 600 at 14px with `14px 26px` padding.
- **Primary:** action blue with white text; hover shifts to blue strong and rises by 1px.
- **Secondary:** white/paper surface, warm hairline, ink text; hover strengthens the border.
- **Earth-band action:** espresso fill and paper text on the pale-sage invitation; secondary links remain forest ink.
- **Focus:** visible blue outline; do not remove keyboard focus styling.

### Chips
- **Style:** paper-white pill with a quiet hairline, ink text, and a sage dot for the current hero slide.
- **State:** slide label and category metadata stay factual and are not used as invented proof.

### Cards / Containers
- **Corner Style:** softly rounded 24px sheets.
- **Background:** white sheet over warm paper; espresso and sage are full section bands.
- **Shadow Strategy:** hairline at rest; reserve shadow for the mobile drawer, not ordinary cards.
- **Internal Padding:** typically 28–32px, reduced naturally on small screens.

### Inputs / Fields
- **Style:** white field, 1px field stroke, 12px radius, 12px vertical / 14px horizontal padding.
- **Focus:** blue border and a soft blue ring; global `:focus-visible` remains a clearly visible outline.
- **Error / Success:** error ink identifies invalid input; forest ink on a pale-sage wash marks success.

### Navigation
- **Desktop:** fixed transparent navigation over the home photograph; frosted paper with a warm hairline after scroll and on inner pages.
- **Mobile:** a paper dialog drawer with Escape close, focus return, scroll lock, and a language switch inside the drawer.
- **Language:** fr/en/ar selector uses a pill group. Arabic sets document direction and keeps joined text free of tracking.

### Photo-led Hero
Full-bleed classroom photography fades into the warm-paper fold. Three Fraunces lines, one italic accent, concise body copy, and a blue next-step button lead into a frosted slide bar. On mobile the cream scrim strengthens behind copy and the slide controls stack below the actions.

### Browser Surfaces
Text selection uses pale sage with forest ink; the caret is action blue; public scrollbars use a thin warm thumb. Reduced-motion preferences disable the hero's authored motion without hiding content or controls.

## Do's and Don'ts

### Do:
- **Do** keep the public site in the warm-light Oura world and `swiss-brutalist.css` as its single stylesheet.
- **Do** use blue for decisive actions and focus, and use the earth ramps for section materials and states.
- **Do** maintain at least 4.5:1 contrast for body and placeholder text; quiet text uses `quiet-ink`, not decorative mute.
- **Do** keep cards to a hairline or a soft shadow, and let surface contrast do most of the depth work.
- **Do** use the Arabic Noto stacks, RTL-aware alignment, and zero tracking on Arabic text.
- **Do** respect reduced motion and preserve visible keyboard focus.

### Don't:
- **Don't** reintroduce the retired Perk lime palette, OTSono, or public dark mode.
- **Don't** put a decorative eyebrow above a heading; place necessary labels beside or below it.
- **Don't** combine a card border with a card shadow.
- **Don't** use mute gray for real text or introduce a second competing action color.
- **Don't** add invented figures, learner identities, or testimonials to visual states.
