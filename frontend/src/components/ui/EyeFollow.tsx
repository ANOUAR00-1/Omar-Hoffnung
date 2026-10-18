'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { prefersReducedMotion } from '../../lib/scrollRuntime'

export interface EyeFollowProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size of each eye in pixels. Default: 18 */
  size?: number
  /** Pupil size in pixels. Default: 7 */
  pupilSize?: number
  /** Eye background color. Default: "#FFFFFF" */
  eyeColor?: string
  /** Pupil color. Default: "#111111" */
  pupilColor?: string
  /** Gap between the two eyes in pixels. Default: 3 */
  gap?: number
  /** Extra class names */
  className?: string
}

export function EyeFollow({
  size = 18,
  pupilSize = 7,
  eyeColor = '#FFFFFF',
  pupilColor = '#111111',
  gap = 3,
  className = '',
  style,
  ...props
}: EyeFollowProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const leftEyeRef = useRef<HTMLSpanElement>(null)
  const rightEyeRef = useRef<HTMLSpanElement>(null)
  const leftPupilRef = useRef<HTMLSpanElement>(null)
  const rightPupilRef = useRef<HTMLSpanElement>(null)

  const [isBlinking, setIsBlinking] = useState(false)
  const mousePos = useRef({ x: -9999, y: -9999 })
  const rafId = useRef<number | null>(null)

  // Max distance pupil can move from center
  const maxTravel = Math.max(1, (size - pupilSize) / 2 - 1)

  // Calculate pupil position for an eye element
  const updatePupil = useCallback(
    (eyeEl: HTMLElement | null, pupilEl: HTMLElement | null) => {
      if (!eyeEl || !pupilEl) return

      const rect = eyeEl.getBoundingClientRect()
      // Center of this eye in viewport coordinates
      const eyeX = rect.left + rect.width / 2
      const eyeY = rect.top + rect.height / 2

      const dx = mousePos.current.x - eyeX
      const dy = mousePos.current.y - eyeY
      const dist = Math.hypot(dx, dy)

      if (dist === 0) {
        pupilEl.style.transform = 'translate3d(0, 0, 0)'
        return
      }

      const angle = Math.atan2(dy, dx)
      // Smooth logarithmic-style saturation so pupils stay inside the white sclera
      const travel = Math.min(maxTravel, maxTravel * (1 - Math.exp(-dist / 80)))
      const px = Math.cos(angle) * travel
      const py = Math.sin(angle) * travel

      pupilEl.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`
    },
    [maxTravel],
  )

  // Render loop driven by requestAnimationFrame
  const render = useCallback(() => {
    updatePupil(leftEyeRef.current, leftPupilRef.current)
    updatePupil(rightEyeRef.current, rightPupilRef.current)
    rafId.current = null
  }, [updatePupil])

  useEffect(() => {
    if (prefersReducedMotion()) return

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current.x = e.clientX
      mousePos.current.y = e.clientY
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(render)
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mousePos.current.x = e.touches[0].clientX
        mousePos.current.y = e.touches[0].clientY
        if (!rafId.current) {
          rafId.current = requestAnimationFrame(render)
        }
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchstart', onTouchMove, { passive: true })

    // Autonomous natural blinking every 3.5 - 6 seconds
    let blinkTimeout: number
    const triggerBlink = () => {
      setIsBlinking(true)
      window.setTimeout(() => {
        setIsBlinking(false)
        const nextDelay = 3500 + Math.random() * 2500
        blinkTimeout = window.setTimeout(triggerBlink, nextDelay)
      }, 140)
    }

    const firstDelay = 2000 + Math.random() * 2000
    blinkTimeout = window.setTimeout(triggerBlink, firstDelay)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchstart', onTouchMove)
      window.clearTimeout(blinkTimeout)
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [render])

  return (
    <span
      ref={containerRef}
      className={`eye-follow ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: `${gap}px`,
        lineHeight: 1,
        verticalAlign: 'middle',
        userSelect: 'none',
        pointerEvents: 'none',
        ...style,
      }}
      aria-hidden="true"
      {...props}
    >
      {/* Left Eye */}
      <span
        ref={leftEyeRef}
        className="eye-follow__eye"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '9999px',
          backgroundColor: eyeColor,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.2), inset 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.12)',
          transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)',
          transition: 'transform 0.1s ease',
        }}
      >
        <span
          ref={leftPupilRef}
          className="eye-follow__pupil"
          style={{
            width: `${pupilSize}px`,
            height: `${pupilSize}px`,
            borderRadius: '9999px',
            backgroundColor: pupilColor,
            display: 'block',
            willChange: 'transform',
          }}
        />
      </span>

      {/* Right Eye */}
      <span
        ref={rightEyeRef}
        className="eye-follow__eye"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '9999px',
          backgroundColor: eyeColor,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.2), inset 0 0 0 1px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.12)',
          transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)',
          transition: 'transform 0.1s ease',
        }}
      >
        <span
          ref={rightPupilRef}
          className="eye-follow__pupil"
          style={{
            width: `${pupilSize}px`,
            height: `${pupilSize}px`,
            borderRadius: '9999px',
            backgroundColor: pupilColor,
            display: 'block',
            willChange: 'transform',
          }}
        />
      </span>
    </span>
  )
}
