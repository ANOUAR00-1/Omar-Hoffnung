import type { RefObject } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useTranslation } from 'react-i18next'
import { q, rise, slideBehind } from './scrollGrammar'
import { getScrollRuntime, prefersReducedMotion } from './scrollRuntime'

gsap.registerPlugin(useGSAP)

/** A beat may hand back cleanup for anything it changed outside the page. */
type Beat = (root: HTMLElement, dir: number) => void | (() => void)

/**
 * Every route opens the same way: the promise and its plate separate as the
 * reader leaves, each band announces itself before its contents arrive, and
 * the invitation closes the page. Page beats add one signature of their own.
 */
const opening: Beat = (root) => {
  // Pages with their own banner (Contact) have no shared hero: the guard keeps
  // GSAP from warning about an anchor this route never renders.
  if (q(root, '.sw-page-hero').length) {
    const frame = q(root, '.sw-page-hero__frame')
    if (frame.length) {
      gsap.to(frame, {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: { trigger: '.sw-page-hero', start: 'top top', end: 'bottom top', scrub: true },
      })
    }
    gsap.to(q(root, '.sw-page-hero__title, .sw-page-hero__lead'), {
      y: 40,
      opacity: 0.4,
      ease: 'none',
      scrollTrigger: { trigger: '.sw-page-hero', start: 'top top', end: 'bottom 40%', scrub: 0.8 },
    })
  }
  rise(q(root, '.sw-section-header, .sw-process__header, .sw-faq__header'), { y: 14, stagger: 0 })
  rise(q(root, '.sw-cta__inner > *'), { y: 16, stagger: 0.06 })
}

export const pageBeats = {
  about: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    // The school's own words arrive as a pair: the text column, then its plate.
    rise(q(root, '.sw-split > *'), { y: 18, stagger: 0.08 })
    rise(q(root, '.sw-values-grid > *'), { y: 18, stagger: 0.07 })
    rise(q(root, '.sw-campus-grid > *'), { y: 18, stagger: 0.07 })
  },

  courses: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    const cards = q(root, '.sw-course-card')
    rise(cards, { y: 20, stagger: 0.08 })
    // The level code is a course's ordinal: it stamps in behind the title.
    slideBehind(cards, '.sw-course-card__code', dir)
    const steps = q(root, '.sw-process__step')
    rise(steps, { y: 18, stagger: 0.08 })
    slideBehind(steps, '.sw-process__num', dir, { start: 'top 88%' })
    rise(q(root, '.sw-faq .sw-acc__item'), { y: 14, stagger: 0.05 })
  },

  stories: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    rise(q(root, '.pk-stories-catalog__header > *'), { y: 16, stagger: 0.06 })

    // Student dossiers rise in a staggered cascade across the register.
    const studentCards = q(root, '.pk-student-card')
    rise(studentCards, { y: 24, stagger: 0.07 })
    // The path stamp slides in from the leading edge after its card lands.
    slideBehind(studentCards, '.pk-student-card__stamp', dir, { x: 14, start: 'top 84%' })

    // Keep the legacy sw-story-card reveal for any old admin-published cards
    // that the school may still have live (they use a different class).
    const legacyCards = q(root, '.sw-story-card')
    if (legacyCards.length) {
      rise(legacyCards, { y: 20, stagger: 0.08 })
      slideBehind(legacyCards, '.sw-story-card__destination', dir, { x: 12, start: 'top 84%' })
    }

    rise(q(root, '.sw-split > *'), { y: 18, stagger: 0.08 })
    rise(q(root, '.sw-cta__inner > *'), { y: 16, stagger: 0.06 })
  },

  team: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    rise(q(root, '.sw-team-card'), { y: 18, stagger: 0.06 })
    gsap.from(q(root, '.sw-team-card__avatar'), {
      scale: 0.96,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.05,
      scrollTrigger: { trigger: '.sw-team-grid', start: 'top 82%' },
    })
  },

  testimonials: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    rise(q(root, '.sw-reviews-grid > *'), { y: 18, stagger: 0.07 })
    rise(q(root, '.pk-video-testimonials__header > *'), { y: 16, stagger: 0.06 })
    rise(q(root, '.pk-video-card'), { y: 26, stagger: 0.08 })
  },

  blog: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    // The toolbar is a control: it arrives with the page and does not move.
    rise(q(root, '.sw-blog-grid > *'), { y: 20, stagger: 0.07 })
  },

  post: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    // Signature beat: on this route the conductor measures the reading, not
    // the page — the rail is full when the article is.
    const body = root.querySelector<HTMLElement>('.sw-article-body')
    getScrollRuntime()?.setSpineRange(body)
    // The prose itself never moves. A reader scrolling back for one more line
    // must not find the paragraph fading up at them.
    rise(q(root, '.sw-article-share'), { y: 12, stagger: 0 })
    rise(q(root, '.sw-blog-grid > *'), { y: 18, stagger: 0.06 })
    return () => getScrollRuntime()?.setSpineRange(null)
  },

  /** Operate register: the direct contact actions never move. Only their surroundings settle. */
  contact: (root: HTMLElement, dir: number) => {
    opening(root, dir)
    rise(q(root, '.geo-card'), { y: 14, x: 12 * dir, stagger: 0.06 })
    rise(q(root, '.geo-side-panel'), { y: 18, stagger: 0 })
    rise(q(root, '.sw-acc__item'), { y: 14, stagger: 0.05 })
  },
} satisfies Record<string, Beat>

/** Mount a route's beats; useGSAP reverts every tween and trigger on unmount. */
export function usePageBeats(beat: Beat, ref: RefObject<HTMLElement | null>): void {
  const { i18n } = useTranslation()
  const dir = i18n.language.split('-')[0] === 'ar' ? -1 : 1
  useGSAP(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    return beat(root, dir)
  }, { scope: ref, dependencies: [dir] })
}
