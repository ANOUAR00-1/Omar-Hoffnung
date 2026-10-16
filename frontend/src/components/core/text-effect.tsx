/**
 * TextEffect — GSAP ScrollTrigger word/char/line reveal.
 *
 * Words (or chars / lines) are split into individual <span> tokens.
 * When the heading scrolls into view GSAP staggers them in from below.
 * Fully integrated with the site's existing Lenis + ScrollTrigger runtime.
 *
 * Usage:
 *   <TextEffect per="word" as="h2" preset="slide" className="pk-section-title">
 *     Section heading text
 *   </TextEffect>
 */

import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../../lib/scrollRuntime'

gsap.registerPlugin(ScrollTrigger)

// ─── Types ───────────────────────────────────────────────────────────────────

export type TextEffectPreset = 'slide' | 'fade' | 'scale' | 'blur'
export type TextEffectPer = 'word' | 'char' | 'line'

export interface TextEffectProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  per?: TextEffectPer
  as?: keyof React.JSX.IntrinsicElements
  className?: string
  preset?: TextEffectPreset
  /** Extra delay before the stagger starts (seconds) */
  delay?: number
  /** Time between each token animation (seconds) */
  staggerDuration?: number
  id?: string
  style?: React.CSSProperties
  /** ScrollTrigger start position. Default: "top 88%" */
  scrollStart?: string
  /** ScrollTrigger end position. Default: "bottom 15%" */
  scrollEnd?: string
  /** Toggle actions string. Default: "play none none reverse" */
  toggleActions?: string
  /** Link animation directly to scroll progress */
  scrub?: boolean | number
  /** Class applied to each token wrapper span */
  segmentWrapperClassName?: string
}

// ─── Preset → GSAP fromVars ───────────────────────────────────────────────

type GsapFromVars = gsap.TweenVars

const PRESET_FROM: Record<TextEffectPreset, GsapFromVars> = {
  slide: { opacity: 0, y: 22 },
  fade:  { opacity: 0 },
  scale: { opacity: 0, scale: 0.82, transformOrigin: 'bottom center' },
  blur:  { opacity: 0, filter: 'blur(10px)' },
}

const PRESET_EASE: Record<TextEffectPreset, string> = {
  slide: 'power3.out',
  fade:  'power2.out',
  scale: 'back.out(1.4)',
  blur:  'power2.out',
}

// ─── Tokenise React children into word/char/line spans ───────────────────────

function getTextContent(node: React.ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getTextContent).join('')
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return getTextContent((node.props as any).children)
  }
  return ''
}

function tokenise(
  node: React.ReactNode,
  per: TextEffectPer,
  dataAttr: string,
  keyPrefix = '0',
  segmentClass?: string,
): React.ReactNode {
  if (typeof node === 'string' || typeof node === 'number') {
    const text = String(node)

    if (per === 'line') {
      return text.split('\n').map((line, i) => (
        <span
          key={`${keyPrefix}-l-${i}`}
          {...{ [dataAttr]: '' }}
          className={`inline-block${segmentClass ? ` ${segmentClass}` : ''}`}
          style={{ display: 'block' }}
        >
          {line}
        </span>
      ))
    }

    if (per === 'char') {
      return text.split(/(\s+)/).map((token, wi) => {
        if (/^\s+$/.test(token)) return <span key={`${keyPrefix}-s-${wi}`}>{token}</span>
        return (
          <span
            key={`${keyPrefix}-w-${wi}`}
            className={`inline-block whitespace-nowrap${segmentClass ? ` ${segmentClass}` : ''}`}
          >
            {token.split('').map((ch, ci) => (
              <span
                key={`${keyPrefix}-c-${ci}`}
                {...{ [dataAttr]: '' }}
                className="inline-block"
              >
                {ch}
              </span>
            ))}
          </span>
        )
      })
    }

    // per === 'word' (default)
    return text.split(/(\s+)/).map((token, i) => {
      if (/^\s+$/.test(token)) return <span key={`${keyPrefix}-s-${i}`}>{token}</span>
      return (
        <span
          key={`${keyPrefix}-w-${i}`}
          {...{ [dataAttr]: '' }}
          className={`inline-block${segmentClass ? ` ${segmentClass}` : ''}`}
        >
          {token}
        </span>
      )
    })
  }

  if (React.isValidElement(node)) {
    const p = (node.props || {}) as any
    return React.cloneElement(node, {
      ...p,
      key: node.key || keyPrefix,
      children: tokenise(p.children, per, dataAttr, `${keyPrefix}-el`, segmentClass),
    })
  }

  if (Array.isArray(node)) {
    return node.map((child, i) =>
      tokenise(child, per, dataAttr, `${keyPrefix}-${i}`, segmentClass),
    )
  }

  return node
}

// ─── Component ───────────────────────────────────────────────────────────────

let _uid = 0
function uid() { return `te-${++_uid}` }

export function TextEffect({
  children,
  per = 'word',
  as = 'p',
  className,
  preset = 'slide',
  delay = 0,
  staggerDuration = 0.05,
  id,
  style,
  scrollStart = 'top 88%',
  scrollEnd = 'bottom 15%',
  toggleActions = 'play none none reverse',
  scrub,
  segmentWrapperClassName,
  ...props
}: TextEffectProps) {
  const containerRef = useRef<HTMLElement>(null)
  // Stable per-instance data attribute so GSAP targets only this heading's tokens
  const dataAttr = useRef(`data-${uid()}`).current

  // Build tokenised JSX (memoised by children identity)
  const content = React.useMemo(
    () => tokenise(children, per, dataAttr, '0', segmentWrapperClassName),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [children, per, dataAttr, segmentWrapperClassName],
  )

  const textLabel = React.useMemo(() => getTextContent(children), [children])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || prefersReducedMotion()) return

    // Collect the token spans
    const tokens = container.querySelectorAll(`[${dataAttr}]`)
    if (!tokens.length) return

    // Set initial hidden state immediately (no flash)
    gsap.set(tokens, PRESET_FROM[preset])

    const scrollTriggerConfig: ScrollTrigger.Vars = {
      trigger: container,
      start: scrollStart,
      end: scrollEnd,
      ...(scrub !== undefined
        ? { scrub }
        : { toggleActions }),
    }

    const tween = gsap.to(tokens, {
      ...Object.fromEntries(
        Object.keys(PRESET_FROM[preset]).map((k) => [
          k,
          k === 'filter' ? 'blur(0px)' : k === 'scale' ? 1 : k === 'opacity' ? 1 : 0,
        ]),
      ),
      opacity: 1,
      duration: 0.55,
      ease: PRESET_EASE[preset],
      stagger: staggerDuration,
      delay: scrub !== undefined ? 0 : delay,
      scrollTrigger: scrollTriggerConfig,
    })

    // If already in viewport on mount, ensure it plays immediately without waiting
    const rect = container.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.88 && rect.bottom > 0) {
      if (scrub === undefined) {
        tween.play()
      }
    }

    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(tokens, { clearProps: 'all' })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, staggerDuration, delay, scrollStart, scrollEnd, toggleActions, scrub, dataAttr])

  const Tag = as as any

  return (
    <Tag
      ref={containerRef}
      className={className}
      id={id}
      style={style}
      aria-label={textLabel || undefined}
      {...props}
    >
      {content}
    </Tag>
  )
}
