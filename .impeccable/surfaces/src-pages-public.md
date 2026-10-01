---
version: 1
slug: "src-pages-public"
primary_target: "src/pages/public"
related_targets: ["src/components/layout"]
---

# Surface brief — public site (the school's front door)

## Scope & mode
All public routes under SiteLayout — `/`, `/about`, `/courses`, `/stories`, `/team`, `/testimonials`, `/blog`, `/blog/:slug`, `/contact`, 404 — plus the shared nav and footer. Mode: **Persuade** at `/` (the page where a visitor decides to get in touch), **Read** on inner pages, both inside one visual world. Trilingual fr/en/ar including RTL. Light-only: the visitor dark theme is retired by user decision (2026-10-15) — the public site joins the admin's fixed warm-paper world.

## Audience, job, constraints
Prospective and current learners (and their parents) in Agadir and nearby, Arabic- and French-speaking first. Job: understand levels, method, and place quickly; trust the school through real photography and honest states (testimonials only when published, no invented figures); take the next step — contact, WhatsApp, or courses. Constraints: all copy, data, hero slideshow, testimonial fan, FAQ accordion, and slide controls stay exactly as-is; `swiss-brutalist.css` remains the single public design system; reduced motion honored; trilingual AR joins never get tracking that breaks them.

## Chosen direction (user-pinned: the same Oura world as /admin, 2026-10-15)
The school as a warm printed brochure that happens to be alive. Cream paper `#f7f1e8`, white sheets, hairline `#e1dcd3`, ink `#1c1b1a` over stone `#4a4741`, one action blue `#2a72de` for the decisive step, earth ramps carrying the bands: espresso `#39221e` record strips where the lime bands stood, sage-pale `#ced4b8` for the closing invitation, sage/forest for positive states, ochre/gold where a true state needs a warmer ink. Type system matches the admin: Fraunces 300 display with real italics for accents, Inter for UI, Noto Serif/Sans Arabic carrying AR. Component language: pill buttons (blue decisive, paper hairline secondary, espresso on earth bands), 24px sheets with hairline OR shadow (never both), frosted paper pills for slide controls, stamp chips on photographs, tabular numerals in fact strips.

## Memorable moment
The first viewport as the school's front page: a full-bleed classroom photograph washing into cream paper at the fold, the frosted "01 / label" tag, three Fraunces lines rising in sequence (one italic), and one blue pill pointing at the next step — the slide bar floating below in a frosted paper pill with an ink hairline of progress.

## Unresolved
None. (Scope — whole public site; type system — same as admin; dark mode — retired; all confirmed by the user, 2026-10-15.)

## Direction contract
THESIS: The front door owns "the school as a warm printed brochure, kept alive" — photography on cream paper, serif headlines, hairline rules, one blue door. It refuses the category-default ed-tech landing (gradient hero, floating stat cards, anonymous stock) and the previous Perk rendition's electric-lime band rhythm by giving every band an earth material with a real job.
OWN-WORLD: Palette #f7f1e8 / #ffffff / #e1dcd3 / #1c1b1a / #4a4741 / #2a72de; earth ramps #ced4b8 #849671 #224228 #bc924c #af751b #6b443d #39221e; type: Fraunces 300 + italic accents over Inter, Noto Serif/Sans Arabic for AR; components: pill buttons, 24px hairline sheets, frosted paper pills, stamp chips, espresso record bands, sage invitation band, ochre stars — recognizable with all copy removed by cream ground + hairlines + earth bands + the single blue door alone.
STORY: A prospective student lands mid-photograph, reads the promise in one serif line, flips three slides of real classrooms, believes the fact strip, walks approach → gallery → programs → method, meets learner voices only when real, gets answers from the FAQ, and takes one blue door: contact.
FIRST VIEWPORT: Fixed transparent nav over a full-bleed photograph that washes into cream at the fold; frosted "01 / label" tag with a sage dot; three Fraunces 300 lines (one italic) rising in sequence; one sentence of body; blue pill primary + paper pill secondary; below, the frosted slide bar — three tab heads with an ink progress hairline, a counter, round prev/next; at 390px the bar stacks and the buttons go full width.
FORM: Persuade-mode landing over the site's own nav/footer in paper-print register; compositions considered — magazine cover, classroom board, broadsheet scroll — landed: the existing photo-led slide hero kept as the mechanism (the slides are real content), recomposed in print-paper materials. seed: none (unavailable).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
