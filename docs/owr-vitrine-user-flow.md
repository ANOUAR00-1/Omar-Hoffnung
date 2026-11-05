# OWR Vitrine User Flow Diagram

*Full public website user flows based on page-by-page analysis of the OWR vitrine.*

---

## Legend (per `.agents/skills/user-flow-diagram/SKILL.md`)

| Symbol | Type | Description |
|--------|------|-------------|
| 🔵 | Entry point | Where the user enters the flow |
| 🟦 | Screen / Page | A view the user sees |
| 🟥 | Decision | A branching point |
| 🟩 | Action | Something the user does |
| ⚙️ | System process | Backend operation |
| 🟪 | End point | Flow completion |
| → | Connector | Arrow showing direction of flow |

---

## Global Shell Navigation (present on every public page)

```
🔵 Home (/)  →  🟦 SiteLayout
  │                       │
  │                       ├─ 🟦 SwissNav (desktop: Home / Courses / About / Stories / Team / Testimonials / Blog)
  │                       │     └─ Mobile drawer: ☰ → links same as desktop + Escape close + focus return
  │                       │
  │                       └─ 🟦 SwissFooter
  │                             • Rail links: Courses / About / Team / Stories / Blog
  │                             • Newsletter: `useSubscriptions().subscribe` inline
  │                             • Socials: Instagram, WhatsApp (`whatsappHref(general.phoneHref)`)
  │                             • ContactDrawer imported (open/onClose, scrim, Escape close)
  │
  └─ Content area depends on route
```

---

## Flow 1: Home Page — Discovery & CTA Paths

```
🔵 Enter at /  (or via SwissNav/ Footer links)
  │
  ▼
🟦 HomePage — Hero section
  │
  ├─ 🟩 CTA: `#cta-btn-rdv` → navigates to `/contact`
  │   └─ 🟦 Route: `/contact` (opens ContactPage)
  │
  ├─ 🟩 CTA: WhatsApp `#cta-btn-whatsapp` → opens `wa.me` link
  │   └─ 🟦 External: WhatsApp chat
  │
  ├─ 🟩 CTA: `#visit-cta-map` → opens external map link `general.mapsQuery`
  │   └─ 🟦 External: Map link
  │
  ├─ 📋 Section: Metrics / Facts / About / Showcase / Course ledger
  │   └─ (linear progression through sectionNodes)
  │
  ├─ 📋 Journey/Process section — step-by-step visual
  │   └─ prev/next card navigation in testimonials fan
  │
  ├─ 🟦 Video Testimonials modal
  │   • Opens on testimonial card click
  │   • Closes on backdrop click
  │   • Focus return after close
  │
  ├─ 🟦 Testimonials fan
  │   • Prev/Next carousel
  │   • Active card highlighting
  │
  ├─ 🟩 CTA: Final “Book RDV” → `/contact` (`#cta-btn-rdv`)
  │
  ├─ 🟦 FAQ section
  │   • SwissAccordion with FAQ items
  │   • No further navigation (internal accordion expansion)
  │
  └─ 🟩 CTA: `#visit-cta-contact` → `/contact`
        └─ 🟦 Route: `/contact`
```

**Error/Edge cases — Home:**
- Video modal: Esc closes; backdrop click closes
- Testimonials: infinite carousel with active state
- FAQ: accordion open/close; no external navigation from within

---

## Flow 2: Courses Page

```
🔵 Enter at /courses  (via SwissNav or Footer)
  │
  ▼
🟦 CoursesPage
  │
  ├─ Hero / course ledger display
  │
  ├─ Section: Course cards with filters/links
  │   • Click card → may navigate to detail or related action
  │
  └─ 🟩 CTA/links back to home or other sections
        └─ 🔵 Return via SwissNav / Footer
```

**Error/Edge cases — Courses:**
- No explicit error paths beyond standard page navigation

---

## Flow 3: Blog — Listing & Post Reading

```
🔵 Enter at /blog  (via SwissNav or Footer)
  │
  ▼
🟦 BlogPage
  │
  ├─ 📋 Blog preview / grid of posts
  │
  ├─ 🟩 CTA: Read more / link to individual post → `/blog/:slug`
  │   └─ 🟦 Route: `/blog/:slug` (BlogPostPage)
  │
  ├─ 🟦 SwissNewsletter component
  │   • Email input + subscribe button
  │   • `useSubscriptions(email)` → returns `true` if newly subscribed, `false` if already subscribed
  │   • Success state shown; duplicate email silently ignored (returns false)
  │
  └─ Pagination / "Load more" (if applicable)
```

**Continue to Blog Post flow:**

```
Enter at /blog/:slug
  │
  ▼
🟦 BlogPostPage — Article body
  │
  ├─ Content sanitized with DOMPurify
  │
  ├─ 🟩 CTA: "Copy link" → `navigator.clipboard.writeText(window.location.href)`
  │   • Copy state: `idle` → `copied` (2500ms auto-reset) → `failed`
  │   • Visual feedback: `shareState` badge
  │
  ├─ 🟦 Related posts section
  │   • Same-category published posts, max 3
  │   • If no unpublished slug → `<NotFoundPage />`
  │
  └─ 🟩 Exit: ← Browser back or SwissNav / Footer return
```

**Error/Edge cases — Blog:**
- Unpublished/slug not found → `NotFoundPage` (see Flow 6)
- Duplicate newsletter subscription → returns false, no error shown
- Copy link failure → resets after 2500ms to `idle`

---

## Flow 4: Contact Page

```
🔵 Enter at /contact  (from Home CTA, SwissNav, or direct)
  │
  ▼
🟦 ContactPage
  │
  ├─ 🟦 Hero / map / FAQ side panel
  │   • Map embed: click-activated (`isMapActive`) with lock overlay
  │   • External map link: `general.mapsQuery`
  │   • Hours, address, phone, WhatsApp displayed
  │
  ├─ 🟦 ContactForm `idPrefix="contact-page"`
  │   • Fields: name (min 2), email (required+email), company (optional), phone (optional), message (min 5)
  │   • Zod validation via `contactSchema(copy)`
  │   • Error messages: `copy.formNameError`, `copy.formEmailError`, `copy.formMessageError`
  │   • Submit: payload includes `subject: 'other'` + company prepended to message
  │   • Success: renders `copy.formSuccessTitle` / `copy.formSuccessBody`
  │   • Disabled while `isSubmitting`
  │   • `copy.formDemoNote` shown
  │
  └─ 🟩 Exit: ← Browser back or SwissNav / Footer return
```

**Error/Edge cases — Contact:**
- Validation error: Zod shows inline errors per field name
- Submit while `isSubmitting`: button disabled
- Duplicate/already-subscribed newsletter: handled by `useSubscriptions` (Flow 3)
- Form success: success state renders copy; after submit, focus returns or stays on form

---

## Flow 5: About / Stories / Team / Testimonials (overview pages)

Each of these pages (`AboutPage`, `StoriesPage`, `TeamPage`, `TestimonialsPage`) follows a similar pattern:

```
🔵 Enter at /about  (or /stories, /team, /testimonials)
  via SwissNav / Footer link
  ▼
🟦 PageName — Hero + content sections
  │
  └─ 🟩 CTA/links:
    • About: typically back to home or deeper navigation
    • Stories: story cards with links
    • Team: member cards, possibly linking to profiles
    • Testimonials: fan with prev/next, video testimonials modal (like Home)
  │
  └─ 🔵 Return via SwissNav / Footer (global shell persists)
```

**Error/Edge cases — About/Stories/Team/Testimonials:**
- Video modal: same as Home (Escape, backdrop click)
- Testimonials fan: prev/next carousel, active card
- No deep error paths beyond navigation

---

## Flow 6: NotFound (404)

```
🔵 Enter at any unmatched route  (e.g. /random, /admin/*) 
  │
  ▼
🟦 NotFoundPage
  │
  └─ 🟩 CTA: "Return Home" → `/`
        └─ 🔵 Return to Home via SwissNav
```

**Error/Edge cases — NotFound:**
- No further branching; single exit to home

---

## Flow 7: Mobile Drawer (global)

```
🔵 Open mobile drawer  (☰ button in SwissNav)
  │
  ▼
🟦 Mobile drawer slides in
  │
  ├─ 🟩 Links: Home / Courses / About / Stories / Team / Testimonials / Blog
  │   • Each link navigates and closes drawer
  │
  ├─ 🟩 Esc key → closes drawer
  │   • Focus returns to trigger element
  │
  └─ 🟩 Any link → 🔵 Return to global shell (SwissNav restored)
```

---

## Summary of Decision Points & Branches

| Flow | Decision | Branches |
|------|----------|----------|
| Home CTA `#cta-btn-rdv` | Navigate to `/contact` | Stay on Home |
| Home WhatsApp CTA | Open external WhatsApp | Stay on Home |
| Home Map CTA | Open external map link | Stay on Home |
| Blog newsletter subscribe | New email → success | Existing email → returns false, no error |
| Blog Post copy link | Copy success (2500ms then reset) | Copy failure → auto-reset to idle |
| ContactForm submit | Success state renders copy | Validation error → inline errors |
| Video modal (Home/About/Testimonials) | Backdrop click → close | Esc → close |
| Mobile drawer link | Navigate + close | Esc → close only |
| Unmatched route | Show NotFoundPage | Return to Home CTA |

---

## Notes & Confirmed Exact References

- **Routes**: `/`, `/about`, `/courses`, `/stories`, `/team`, `/testimonials`, `/blog`, `/blog/:slug`, `/contact`, `*404` → `NotFoundPage`
- **Navigation**: SwissNav desktop + mobile drawer; SwissFooter rail links
- **Forms**: `ContactForm.tsx` — `contactSchema(copy)` with `name` min 2, `email` required+email, `message` min 5; optional `company`, `phone`
- **ContactDrawer**: `open/onClose` props; `lockBodyScroll()`; Escape close; focus return to trigger; `role="dialog" aria-modal="true" aria-labelledby="contact-drawer-title"`
- **Newsletter**: `useSubscriptions().subscribe(email)` — returns `boolean`; false if already subscribed
- **Video modal**: closes on backdrop click; Esc supported; focus return
- **FAQ**: SwissAccordion on HomePage; items from `copy.courses.faq`
- **Copy link (BlogPost)**: `navigator.clipboard.writeText(window.location.href)`; `shareState` = `idle`/`copied`/`failed`; 2500ms auto-reset

---
*Diagram generated from page-by-page reading of the OWR vitrine public website.*