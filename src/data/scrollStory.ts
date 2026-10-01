/**
 * Beat ledger for the landing page (scroll-world-storytelling, mode 3:
 * HTML / data / type). Copy lives in landingCopy; this file only names the
 * scroll weight and the motion verb for each beat.
 */
export const storyBeats = [
  {
    id: 'hook',
    scene: 'the split hero: promise on paper, classroom plate on the path',
    headline: 'German opens doors',
    evidence: 'heroSlides — three real slides, admin-overridable',
    motion: 'plate and copy separate on scroll; the spine begins',
    scroll: 1.0,
  },
  {
    id: 'ground',
    scene: 'facts strip on the spine',
    headline: 'What is already true',
    evidence: 'levels A1→B2, Agadir, CECLL, FR/EN/AR — no invented numbers',
    motion: 'cards rise into line, one stagger',
    scroll: 0.7,
  },
  {
    id: 'method',
    scene: 'three numbered programs',
    headline: 'How the school works',
    evidence: 'service1–3 copy',
    motion: 'gold rule draws under each title',
    scroll: 0.9,
  },
  {
    id: 'stage',
    scene: 'pinned at-a-glance panel beside six scrolling reasons',
    headline: 'Why this school',
    evidence: 'whyItems ↔ whyPanelItems, one-to-one',
    motion: 'the summary column tracks the argument line by line',
    scroll: 1.8,
  },
  {
    id: 'evidence',
    scene: 'the school in pictures',
    headline: 'Real rooms, real classes',
    evidence: 'classroomImages — the school’s own photography',
    motion: 'plates drift at two speeds',
    scroll: 1.0,
  },
  {
    id: 'payoff',
    scene: 'footer colophon',
    headline: 'Omars / Hoffnung',
    evidence: 'site name, phone, address, socials',
    motion: 'the two wordmark lines assemble as the page ends',
    scroll: 0.8,
  },
] as const

export type StoryBeat = (typeof storyBeats)[number]
