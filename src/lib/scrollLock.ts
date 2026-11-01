import type Lenis from 'lenis'

/**
 * Lenis keeps scrolling alive through the window, so locking the body alone
 * does not stop a smooth-scroll page. Drawers call lockBodyScroll() and get
 * back a restore function that releases both.
 */
let instance: Lenis | null = null

export function registerLenis(lenis: Lenis | null) {
  instance = lenis
}

export function lockBodyScroll(): () => void {
  const previous = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  instance?.stop()
  return () => {
    document.body.style.overflow = previous
    instance?.start()
  }
}
