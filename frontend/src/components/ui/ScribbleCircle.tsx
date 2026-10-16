import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../../lib/scrollRuntime'

gsap.registerPlugin(ScrollTrigger)

export type ScribbleVariant = 'circle' | 'underline' | 'box' | 'highlight'

export interface ScribbleCircleProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The word/phrase to highlight */
  word?: string
  /** Alternative to word: pass children elements or text */
  children?: React.ReactNode
  /** Visual scribble variant */
  variant?: ScribbleVariant
  /** Custom stroke or fill color */
  stroke?: string
  /** Custom stroke width override */
  strokeWidth?: number
  /** Duration of draw animation in seconds */
  duration?: number
  /** Delay before draw animation starts in seconds */
  delay?: number
  /** Whether to trigger via GSAP ScrollTrigger (default: true) */
  triggerOnScroll?: boolean
  /** Additional custom class names */
  className?: string
}

const DEFAULT_STROKES: Record<ScribbleVariant, string> = {
  circle: '#FACC15',
  underline: '#FB7185',
  box: '#38BDF8',
  highlight: '#A3E635',
}

export function ScribbleCircle({
  word,
  children,
  variant = 'circle',
  stroke,
  strokeWidth,
  duration = 0.75,
  delay = 0.1,
  triggerOnScroll = true,
  className = '',
  ...rest
}: ScribbleCircleProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const pathRef = useRef<SVGPathElement>(null)

  const effectiveStroke = stroke ?? DEFAULT_STROKES[variant]
  const content = children ?? word ?? ''
  const isHighlight = variant === 'highlight'

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    const path = pathRef.current
    const container = containerRef.current
    if (!path || !container) return

    // Reduced motion: show static immediately
    if (prefersReducedMotion()) {
      if (isHighlight) {
        path.style.opacity = '0.35'
      } else {
        path.style.strokeDasharray = 'none'
        path.style.strokeDashoffset = '0'
      }
      path.style.visibility = 'visible'
      return
    }

    const checkInView = () => {
      const rect = container.getBoundingClientRect()
      const vh = window.innerHeight || document.documentElement.clientHeight || 800
      return rect.top <= vh && rect.bottom >= 0
    }

    if (isHighlight) {
      gsap.set(path, {
        visibility: 'visible',
        opacity: 0,
        transformOrigin: 'left center',
        scaleX: 0,
      })
      const animateHighlight = () => {
        gsap.to(path, {
          scaleX: 1,
          opacity: 0.35,
          duration: duration * 0.85,
          delay,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }
      if (!triggerOnScroll || checkInView()) {
        animateHighlight()
      } else {
        const trigger = ScrollTrigger.create({
          trigger: container,
          start: 'top 95%',
          once: true,
          onEnter: animateHighlight,
        })
        return () => trigger.kill()
      }
      return
    }

    // Stroke-based drawing animation (circle, underline, box)
    let length = 400
    try {
      const measured = path.getTotalLength()
      if (measured && measured > 0) {
        length = Math.ceil(measured) + 10
      }
    } catch {
      length = 400
    }

    path.style.strokeDasharray = `${length}`
    path.style.strokeDashoffset = `${length}`
    path.style.visibility = 'visible'

    const animateStroke = () => {
      gsap.to(path, {
        strokeDashoffset: 0,
        duration,
        delay,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    // If triggerOnScroll is false OR element is already in viewport, animate immediately!
    if (!triggerOnScroll || checkInView()) {
      animateStroke()
    } else {
      const trigger = ScrollTrigger.create({
        trigger: container,
        start: 'top 95%',
        once: true,
        onEnter: animateStroke,
      })
      return () => trigger.kill()
    }
  }, [variant, duration, delay, triggerOnScroll, isHighlight])

  return (
    <span
      ref={containerRef}
      className={`sw-scribble sw-scribble--${variant} ${className}`.trim()}
      {...rest}
    >
      <span className="sw-scribble__content">{content}</span>

      {variant === 'circle' && (
        <svg
          className="sw-scribble__svg sw-scribble__svg--circle"
          viewBox="0 0 300 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M 25,20 C -5,45 0,75 30,95 C 75,110 220,108 260,92 C 295,75 300,35 270,18 C 235,2 60,0 20,18 C 5,26 2,42 2,42"
            fill="none"
            stroke={effectiveStroke}
            strokeWidth={strokeWidth ?? 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'underline' && (
        <svg
          className="sw-scribble__svg sw-scribble__svg--underline"
          viewBox="0 0 300 24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M 2,12 C 50,18 100,20 150,14 C 200,8 250,12 298,15"
            fill="none"
            stroke={effectiveStroke}
            strokeWidth={strokeWidth ?? 4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'box' && (
        <svg
          className="sw-scribble__svg sw-scribble__svg--box"
          viewBox="0 0 300 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M 12,100 C 8,70 8,35 12,18 C 14,12 18,10 28,10 C 100,7 200,8 276,11 C 285,11 290,16 288,24 C 286,55 287,85 284,104 C 282,110 276,112 266,111 C 195,108 95,109 26,109 C 16,109 10,105 11,98"
            fill="none"
            stroke={effectiveStroke}
            strokeWidth={strokeWidth ?? 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'highlight' && (
        <svg
          className="sw-scribble__svg sw-scribble__svg--highlight"
          viewBox="0 0 300 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d="M 4,12 C 90,8 210,10 296,12 C 298,35 298,65 296,88 C 210,90 90,88 4,86 C 2,65 2,35 4,12 Z"
            fill={effectiveStroke}
            stroke="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </span>
  )
}

export default ScribbleCircle
