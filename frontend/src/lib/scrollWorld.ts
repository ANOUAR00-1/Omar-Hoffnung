import gsap from 'gsap'
import { STAGE_MIN_WIDTH, prefersReducedMotion } from './scrollRuntime'
import { q, rise, slideBehind } from './scrollGrammar'

export interface ScrollWorldOptions {
  isRtl: boolean
}

/**
 * The landing page's beats (mode 3: HTML / data / type). The conductor, the
 * smooth scroll and the footer payoff live in the site shell, so this director
 * only choreographs the route itself.
 */
export function mountScrollWorld(root: HTMLElement | null, { isRtl }: ScrollWorldOptions): () => void {
  if (!root || typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const stage = window.matchMedia(`(min-width: ${STAGE_MIN_WIDTH}px)`)
  const dir = isRtl ? -1 : 1

  const ctx = gsap.context(() => {
    // Beat 1 — the hook: the promise and the photograph separate as you leave.
    gsap.to('.sw-hero__photo', {
      yPercent: -5,
      ease: 'none',
      scrollTrigger: { trigger: '.sw-hero', start: 'top top', end: 'bottom top', scrub: true },
    })
    gsap.to('.sw-hero__copy', {
      y: 64,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: { trigger: '.sw-hero', start: 'top top', end: 'bottom 30%', scrub: 0.8 },
    })

    // Beat 2 — ground: the facts line up on the spine.
    rise(q(root, '.pk-stats-strip .pk-stat-card'), { y: 18, stagger: 0.07 })

    // Beat 3 — method: programs rise, and each ordinal slides in behind its title.
    const cards = q(root, '.pk-services__grid .pk-service-card')
    rise(cards, { y: 20, stagger: 0.1 })
    slideBehind(cards, '.pk-service-card__num', dir)

    // Beat 3b — level details & schedules: course ledger and schedule cohorts rise.
    rise(q(root, '.pk-course-info__header, .pk-course-info__rail-wrap'), { y: 18, stagger: 0.08 })
    rise(q(root, '.pk-course-ledger'), { y: 24, stagger: 0 })
    rise(q(root, '.pk-group-schedules__header'), { y: 18, stagger: 0 })
    rise(q(root, '.pk-group-schedules__list .pk-cohort-card'), { y: 20, stagger: 0.08 })

    // Beat 4 — the stage: six reasons scroll past one summary that holds its place.
    if (stage.matches) root.querySelector('.sw-why')?.classList.add('is-stage')
    q(root, '.sw-why__item').forEach((item) => {
      const bar = item.querySelector('.sw-why__item-bar')
      if (bar) gsap.fromTo(bar, { scaleY: 0.2 }, {
        scaleY: 1,
        ease: 'power2.out',
        scrollTrigger: { trigger: item, start: 'top 80%' },
      })
    })
    const panelFill = q(root, '.sw-why__panel-progress-fill')
    if (panelFill.length) {
      gsap.set(panelFill, { scaleY: 0 })
      gsap.to(panelFill, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.sw-why__list', start: 'top 72%', end: 'bottom 55%', scrub: 0.5 },
      })
    }

    // Beat 5 — evidence: the rooms drift at two speeds.
    q(root, '.pk-showcase__grid .pk-img-card').forEach((plate, index) => {
      gsap.to(plate, {
        y: index % 2 === 0 ? -34 : 34,
        ease: 'none',
        scrollTrigger: { trigger: '.pk-showcase', start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })

    // Beat 6 — the rest of the road: visit, quotes, questions, the invitation.
    rise(q(root, '.sw-visit__card'), { y: 20, stagger: 0 })
    // The deck rises as one object. Revealing the individual cards instead
    // would overwrite the inline transform and opacity React writes for the
    // fan — GSAP and React were both owning `style` on the same nodes, so every
    // card ended up fully opaque and flat in a pile.
    rise(q(root, '.pk-testimonials .pk-section-header'), { y: 18, stagger: 0.06 })
    rise(q(root, '.pk-testimonials .sw-fan-stage'), { y: 16, stagger: 0 })
    rise(q(root, '.pk-video-testimonials__header > *'), { y: 16, stagger: 0.06 })
    rise(q(root, '.pk-video-card'), { y: 26, stagger: 0.08 })
    rise(q(root, '.sw-faq .sw-acc__item, .pk-faq .sw-acc__item'), { y: 14, stagger: 0.05 })
    rise(q(root, '.sw-cta__inner > *, .pk-cta__inner > *'), { y: 16, stagger: 0.06 })
  }, root)

  return () => {
    root.querySelector('.sw-why')?.classList.remove('is-stage')
    ctx.revert()
  }
}
