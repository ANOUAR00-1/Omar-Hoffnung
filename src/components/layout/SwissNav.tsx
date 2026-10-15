import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X } from 'lucide-react'
import { getContent } from '../../data/content'
import { getLandingCopy } from '../../data/landingCopy'

export function SwissNav() {
  const { i18n } = useTranslation()
  const location = useLocation()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const copy = getContent(i18n.language)
  const l = getLandingCopy(i18n.language)
  const navLinks = [
    { to: '/', label: copy.common.home },
    { to: '/courses', label: copy.common.courses },
    { to: '/about', label: copy.common.about },
    { to: '/stories', label: copy.common.stories },
    { to: '/team', label: copy.common.team },
    { to: '/testimonials', label: copy.common.reviews },
    { to: '/blog', label: l.nav.blog },
  ]

  const isHome = location.pathname === '/'

  useEffect(() => {
    // Close mobile menu on route change
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    let rafId: number
    const onScroll = () => {
      rafId = requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 20)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  // Drawer behaviour: lock the page behind it, move focus inside, close on
  // Escape, and hand focus back to the toggle when it closes.
  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKeyDown)
      toggleRef.current?.focus()
    }
  }, [mobileOpen])

  // On home, transparent when at top; on inner pages, always frosted for contrast
  const navClass = isHome && !isScrolled
    ? 'sw-nav sw-nav--transparent'
    : 'sw-nav sw-nav--scrolled'

  const currentLang = i18n.language?.split('-')[0] || 'fr'

  return (
    <>
      <nav className={navClass} aria-label={l.nav.aria}>
        <div className="sw-container sw-nav__inner">
          <Link to="/" className="sw-nav__brand" aria-label={l.nav.brandAria}>
            OMARS HOFFNUNG
          </Link>

          <ul className="sw-nav__links" role="list">
            {navLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    isActive ? 'sw-nav__link sw-nav__link--active' : 'sw-nav__link'
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="sw-nav__actions">
            {/* Language Switcher */}
            <div className="sw-lang-switch" role="group" aria-label={l.nav.langsAria}>
              {(['fr', 'en', 'ar'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => void i18n.changeLanguage(code)}
                  className={`sw-lang-btn ${currentLang === code ? 'sw-lang-btn--active' : ''}`}
                  aria-pressed={currentLang === code}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Contact Pill CTA */}
            <Link to="/contact" className="sw-nav__cta" id="global-nav-contact">
              {copy.common.contact}
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              ref={toggleRef}
              type="button"
              className="sw-nav__mobile-toggle"
              aria-label={mobileOpen ? l.nav.menuClose : l.nav.menuOpen}
              aria-expanded={mobileOpen}
              aria-controls="sw-mobile-nav"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="sw-mobile-overlay">
          <div
            id="sw-mobile-nav"
            className="sw-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={l.nav.menuAria}
          >
            <div className="sw-mobile-header">
              <span className="sw-nav__brand">OMARS HOFFNUNG</span>
              <button
                ref={closeRef}
                type="button"
                className="sw-nav__mobile-toggle"
                onClick={() => setMobileOpen(false)}
                aria-label={l.nav.menuClose}
              >
                <X size={22} />
              </button>
            </div>

            <ul className="sw-mobile-links" role="list">
              {navLinks.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      isActive ? 'sw-mobile-link sw-mobile-link--active' : 'sw-mobile-link'
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
              <li>
                <Link
                  to="/contact"
                  className="sw-btn--primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{copy.common.contact}</span>
                </Link>
              </li>
            </ul>

            <div className="sw-mobile-footer">
              <span className="sw-lang-label">{l.nav.langLabel}</span>
              <div className="sw-lang-switch" role="group" aria-label={l.nav.langsAria}>
                {(['fr', 'en', 'ar'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      void i18n.changeLanguage(code)
                      setMobileOpen(false)
                    }}
                    className={`sw-lang-btn ${currentLang === code ? 'sw-lang-btn--active' : ''}`}
                    aria-pressed={currentLang === code}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
