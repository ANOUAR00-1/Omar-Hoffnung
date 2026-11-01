import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const q = (root: ParentNode, selector: string): HTMLElement[] =>
  Array.from(root.querySelectorAll(selector)) as HTMLElement[]

const easeOut = 'power3.out'

/**
 * The site's one reveal grammar: a block settles into place as it enters and
 * gives the motion back when the reader scrolls up past it. Initial states are
 * set here, in JS, never in CSS — a reduced-motion or no-JS reader sees the
 * finished page.
 */
export function rise(
  targets: HTMLElement[],
  { y = 22, x = 0, stagger = 0.08, start = 'top 88%' }: { y?: number; x?: number; stagger?: number; start?: string } = {},
): void {
  if (!targets.length) return
  gsap.set(targets, { x, y, opacity: 0 })
  ScrollTrigger.batch(targets, {
    start,
    once: false,
    onEnter: (els) => gsap.to(els, { x: 0, y: 0, opacity: 1, duration: 0.65, stagger, ease: easeOut, overwrite: true }),
    onLeaveBack: (els) => gsap.to(els, { x, y, opacity: 0, duration: 0.3, stagger: stagger / 2, ease: 'power2.in', overwrite: true }),
  })
}

/**
 * A host's marker — an ordinal, a level code, a step number — slides in from
 * the leading edge just behind the host itself, so the number reads as
 * stamped after the thing it numbers.
 */
export function slideBehind(
  hosts: HTMLElement[],
  childSelector: string,
  dir: number,
  { x = 16, start = 'top 85%' }: { x?: number; start?: string } = {},
): void {
  if (!hosts.length) return
  const marks = hosts
    .map((host) => host.querySelector<HTMLElement>(childSelector))
    .filter((mark): mark is HTMLElement => Boolean(mark))
  if (!marks.length) return
  gsap.set(marks, { opacity: 0, x: x * dir })
  ScrollTrigger.batch(hosts, {
    start,
    onEnter: (batch) => {
      batch.forEach((host, i) => {
        const mark = host.querySelector<HTMLElement>(childSelector)
        if (mark) gsap.to(mark, { opacity: 1, x: 0, duration: 0.5, delay: i * 0.06, ease: easeOut, overwrite: true })
      })
    },
  })
}
