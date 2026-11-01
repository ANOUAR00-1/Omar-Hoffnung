import gsap from 'gsap'
import { prefersReducedMotion } from './scrollRuntime'

/**
 * The payoff every public route ends on: the footer colophon assembles itself
 * as the page closes. Mounted once with the shell, so the brand lands the same
 * way after the landing page and after a blog post.
 */
export function mountShellBeats(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const ctx = gsap.context(() => {
    gsap.fromTo('.sw-footer__wordmark',
      { clipPath: 'inset(0 0 100% 0)', y: 26 },
      { clipPath: 'inset(0 0 -10% 0)', y: 0, ease: 'none', scrollTrigger: { trigger: '.sw-footer', start: 'top 92%', end: 'top 42%', scrub: 0.6 } })
    gsap.fromTo('.sw-footer__wordmark--tail',
      { clipPath: 'inset(0 0 100% 0)', y: 30 },
      { clipPath: 'inset(0 0 -12% 0)', y: 0, ease: 'none', scrollTrigger: { trigger: '.sw-footer__closing', start: 'top 96%', end: 'top 72%', scrub: 0.6 } })
    gsap.fromTo('.sw-footer__cta',
      { scale: 0.94, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.sw-footer__closing', start: 'top 90%' } })
  })

  return () => ctx.revert()
}
