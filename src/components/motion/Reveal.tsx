import { m } from 'motion/react'
import type { ReactNode } from 'react'

// Scroll-reveal building blocks for public pages.
//
// - Only opacity + vertical movement: direction-neutral, so LTR and RTL
//   layouts animate identically.
// - `viewport.once` keeps animations one-shot; elements already in view on
//   load simply play on mount.
// - `prefers-reduced-motion` is handled globally by <MotionConfig
//   reducedMotion="user"> in main.tsx, so no per-component checks needed.

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

type RevealProps = {
  children: ReactNode
  className?: string
  /** Stagger delay in seconds; keep small (<= 0.3) so content never feels late. */
  delay?: number
  distance?: number
}

export function Reveal({ children, className, delay = 0, distance = 24 }: RevealProps) {
  return (
    <m.div
      className={className}
      data-motion-reveal=""
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-64px' }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </m.div>
  )
}

// Props to spread onto an existing motion element (e.g. motion.article)
// when an extra wrapper div would break grid/flex layouts. Deliberately
// typed as a minimal object (no element-specific handlers) so the same
// value spreads onto any motion target.
export function revealItemProps(delay = 0, distance = 24) {
  return {
    'data-motion-reveal': '',
    initial: { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-64px' },
    transition: { duration: 0.55, delay, ease: EASE },
  }
}

// Cap stagger delays so long grids don't leave late items waiting.
export function staggerDelay(index: number, step = 0.06, max = 0.24): number {
  return Math.min(index * step, max)
}

export { EASE }
