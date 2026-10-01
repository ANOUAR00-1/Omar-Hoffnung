import { useState, type ReactNode } from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { ChevronDown } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { TargetAndTransition, Variants } from 'motion/react'
import { motionTokens } from '../../lib/motionTokens'

export interface SwissAccordionItem {
  title: string
  content: ReactNode
}

export interface SwissAccordionProps {
  items: SwissAccordionItem[]
  /** Index of the row open on first render. Pass -1 to start with every row closed. */
  defaultOpen?: number
  /** "lg" suits page-level FAQs: questions at the large text size, answers at body size. */
  size?: 'md' | 'lg'
}

/** Height follows the content on a spring that never overshoots; closed panels leave the accessibility tree once they finish collapsing. */
const panelOpen: TargetAndTransition = { height: 'auto', opacity: 1, visibility: 'visible' }
const panelClosed: TargetAndTransition = { height: 0, opacity: 0, transitionEnd: { visibility: 'hidden' } }
/** The answer settles down into place with a brief focus pull as the panel opens. */
const contentOpen: TargetAndTransition = { y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }
const contentClosed: TargetAndTransition = { y: -6, filter: `blur(${motionTokens.blur.subtle}px)` }
/** Toggling mid-flight retargets the height spring from its current value instead of restarting. */
const panelMotion: Variants = {
  open: {
    ...panelOpen,
    transition: {
      height: motionTokens.spring.smooth,
      opacity: { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter },
    },
  },
  closed: {
    ...panelClosed,
    transition: {
      height: motionTokens.spring.smooth,
      opacity: { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard },
    },
  },
}
const contentMotion: Variants = {
  open: {
    ...contentOpen,
    transition: {
      y: motionTokens.spring.smooth,
      filter: { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter },
    },
  },
  closed: {
    ...contentClosed,
    transition: { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard },
  },
}
/** Reduced motion: same end states in one step. */
const panelStill: Variants = {
  open: { ...panelOpen, transition: { duration: 0 } },
  closed: { ...panelClosed, transition: { duration: 0 } },
}
const contentStill: Variants = {
  open: { ...contentOpen, transition: { duration: 0 } },
  closed: { ...contentClosed, transition: { duration: 0 } },
}

/**
 * Single-open FAQ disclosure built on Radix Accordion, styled by the public
 * design system (`.sw-acc` in swiss-brutalist.css). Radix wires
 * aria-expanded/aria-controls and the heading semantics; Motion owns the height
 * so a toggle mid-flight retargets instead of restarting.
 */
export function SwissAccordion({ items, defaultOpen = 0, size = 'md' }: SwissAccordionProps) {
  const initialValue = defaultOpen >= 0 && defaultOpen < items.length ? String(defaultOpen) : ''
  const [openValue, setOpenValue] = useState(initialValue)
  const reduced = useReducedMotion()
  return (
    <AccordionPrimitive.Root
      className={['sw-acc', size === 'lg' ? 'sw-acc--lg' : ''].filter(Boolean).join(' ')}
      type="single"
      collapsible
      value={openValue}
      onValueChange={setOpenValue}
    >
      {items.map((item, index) => {
        const open = openValue === String(index)
        return (
          <AccordionPrimitive.Item className="sw-acc__item" value={String(index)} key={`${item.title}-${index}`}>
            <AccordionPrimitive.Header className="sw-acc__header">
              <AccordionPrimitive.Trigger className="sw-acc__trigger">
                <span>{item.title}</span>
                <m.span
                  className="sw-acc__icon"
                  initial={false}
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={reduced ? { duration: 0 } : motionTokens.spring.snappy}
                >
                  <ChevronDown size={18} aria-hidden="true" />
                </m.span>
              </AccordionPrimitive.Trigger>
            </AccordionPrimitive.Header>
            {/* Radix keeps semantics and ids; motion owns the height so a toggle mid-flight retargets instead of restarting. */}
            <AccordionPrimitive.Content forceMount asChild>
              <m.div
                className="sw-acc__panel"
                initial={false}
                animate={open ? 'open' : 'closed'}
                variants={reduced ? panelStill : panelMotion}
              >
                <m.div className="sw-acc__panel-inner" variants={reduced ? contentStill : contentMotion}>
                  {item.content}
                </m.div>
              </m.div>
            </AccordionPrimitive.Content>
          </AccordionPrimitive.Item>
        )
      })}
    </AccordionPrimitive.Root>
  )
}

export default SwissAccordion
