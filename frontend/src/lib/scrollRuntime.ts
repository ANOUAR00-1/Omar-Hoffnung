import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { registerLenis } from './scrollLock'

gsap.registerPlugin(ScrollTrigger)

/** Below this width the conductor has no margin to live in; reveals still run. */
export const STAGE_MIN_WIDTH = 1000

export interface ScrollRuntime {
  /** Re-point the conductor at a sub-range of the document, or back to the whole shell. */
  setSpineRange(target: HTMLElement | null): void
  refresh(): void
}

let runtime: ScrollRuntime | null = null

export function getScrollRuntime(): ScrollRuntime | null {
  return runtime
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * The site's scroll runtime: one Lenis instance on the GSAP ticker, one spine
 * conductor, mounted by the site shell so every public route shares them.
 *
 * Under reduced motion nothing is constructed at all — no smooth scroll, no
 * conductor, no initial states — so the page is an ordinary document.
 */
export function mountScrollRuntime(shell: HTMLElement | null): () => void {
  if (!shell || typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const previousScrollBehavior = document.documentElement.style.scrollBehavior
  document.documentElement.style.scrollBehavior = 'auto'

  const lenis = new Lenis({
    autoRaf: false,
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  })
  lenis.on('scroll', ScrollTrigger.update)
  registerLenis(lenis)

  const raf = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  const stage = window.matchMedia(`(min-width: ${STAGE_MIN_WIDTH}px)`)
  const spineFill = shell.querySelector<HTMLElement>('.sw-spine__fill')
  let spineTween: gsap.core.Tween | null = null

  const drawSpine = (target: HTMLElement | null) => {
    spineTween?.kill()
    if (!spineFill || !stage.matches) return
    // A sub-range measures its own passage: the rail is full when the reader
    // has carried the block past the top of the screen. Works for any height.
    spineTween = gsap.fromTo(spineFill, { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: target ?? shell,
        start: 'top top',
        end: target ? 'bottom top' : 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    })
  }
  drawSpine(null)

  runtime = {
    setSpineRange: (target) => drawSpine(target),
    refresh: () => ScrollTrigger.refresh(),
  }

  // Layout settles after fonts land; ScrollTrigger measures once at load.
  const refresh = () => ScrollTrigger.refresh()
  if (document.fonts?.status === 'loaded') refresh()
  else document.fonts?.ready.then(refresh).catch(() => {})

  return () => {
    gsap.ticker.remove(raf)
    gsap.ticker.lagSmoothing(500, 33)
    registerLenis(null)
    lenis.destroy()
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    spineTween?.kill()
    if (spineFill) gsap.set(spineFill, { clearProps: 'all' })
    runtime = null
  }
}
