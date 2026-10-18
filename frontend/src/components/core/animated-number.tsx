'use client'

import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../../lib/scrollRuntime'

gsap.registerPlugin(ScrollTrigger)

export interface AnimatedNumberProps extends React.HTMLAttributes<HTMLElement> {
  /** The target number to count up to */
  value: number
  /** Class name for the element */
  className?: string
  /** Duration of count animation in seconds or springOptions. Default: 1.8 */
  duration?: number
  /** For compatibility with motion-primitives springOptions */
  springOptions?: {
    bounce?: number
    duration?: number
  }
  /** HTML tag name. Default: 'span' */
  as?: keyof React.JSX.IntrinsicElements
  /** Custom formatter for the displayed number (e.g. (v) => v.toFixed(1)) */
  format?: (value: number) => string
  /** Starting number. Default: 0 */
  startValue?: number
  /** GSAP easing. Default: 'power2.out' */
  ease?: string
  /** Delay in seconds before counting begins */
  delay?: number
  /** Whether to trigger count on scroll. Default: true */
  scrollTrigger?: boolean | ScrollTrigger.Vars
  /** ScrollTrigger start viewport position. Default: 'top 92%' */
  scrollStart?: string
  /** Whether the count-up runs once or repeats on scroll. Default: true */
  once?: boolean
}

export function AnimatedNumber({
  value,
  className = '',
  duration = 1.8,
  springOptions,
  as = 'span',
  format,
  startValue = 0,
  ease = 'power2.out',
  delay = 0,
  scrollTrigger = true,
  scrollStart = 'top 92%',
  once = true,
  style,
  ...props
}: AnimatedNumberProps) {
  const elRef = useRef<HTMLElement>(null)

  // Normalize duration: if springOptions.duration passed in ms (e.g. 2000), convert to 2s
  let animDuration = duration
  if (springOptions?.duration) {
    animDuration = springOptions.duration > 10 ? springOptions.duration / 1000 : springOptions.duration
  }

  useLayoutEffect(() => {
    const el = elRef.current
    if (!el) return

    const formatVal = (num: number) => (format ? format(num) : Math.round(num).toLocaleString())

    if (prefersReducedMotion()) {
      el.textContent = formatVal(value)
      return
    }

    // Set initial display
    el.textContent = formatVal(startValue)

    const counter = { val: startValue }

    let triggerConfig: ScrollTrigger.Vars | undefined = undefined
    if (scrollTrigger !== false) {
      if (typeof scrollTrigger === 'object') {
        triggerConfig = { trigger: el, ...scrollTrigger }
      } else {
        triggerConfig = {
          trigger: el,
          start: scrollStart,
          once: once,
          toggleActions: once ? 'play none none none' : 'play none none reverse',
        }
      }
    }

    const tween = gsap.to(counter, {
      val: value,
      duration: animDuration,
      ease,
      delay,
      scrollTrigger: triggerConfig,
      onUpdate: () => {
        if (el) {
          el.textContent = formatVal(counter.val)
        }
      },
      onComplete: () => {
        if (el) {
          el.textContent = formatVal(value)
        }
      },
    })

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [value, startValue, animDuration, ease, delay, scrollTrigger, scrollStart, once, format])

  const Component = as as 'span'
  const initialText = format ? format(value) : Math.round(value).toLocaleString()

  return (
    <Component
      ref={elRef as unknown as React.Ref<HTMLSpanElement>}
      className={className}
      style={{
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
      {...props}
    >
      {initialText}
    </Component>
  )
}
