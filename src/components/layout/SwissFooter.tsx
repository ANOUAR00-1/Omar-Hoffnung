import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { classroomImages, getContent, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'
import { useSubmissions } from '../../store/submissions'
import { ContactDrawer } from '../ui/ContactDrawer'

export function SwissFooter() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const isRtl = locale === 'ar'
  const copy = getContent(locale)
  const blog = getPhase4Content(locale).blog
  const contact = getPhase4Content(locale).contact
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const subscribe = useSubmissions((state) => state.subscribe)

  const whatsapp = whatsappHref(general.phoneHref)
  const address = general.address[locale] || general.address.fr

  // The reference spells the brand across two giant lines; the site name is
  // admin-editable, so the split degrades to a single line when it has no space.
  const [brandHead = '', ...brandTailParts] = general.siteName.split(' ')
  const brandTail = brandTailParts.join(' ')

  const dot = l.footer.tagline.indexOf('. ')
  const taglineLead = dot > 0 ? l.footer.tagline.slice(0, dot + 1) : l.footer.tagline
  const taglineRest = dot > 0 ? l.footer.tagline.slice(dot + 2) : ''

  const rail = [
    { label: l.footer.linkLevels, to: '/courses' },
    { label: l.footer.linkAbout, to: '/about' },
    { label: l.footer.linkTeam, to: '/team' },
    { label: l.footer.linkStories, to: '/stories' },
    { label: l.footer.linkBlog, to: '/blog' },
  ]

  const socials = [
    { label: 'Instagram', href: general.instagramUrl, aria: l.footer.instagramAria },
    { label: 'WhatsApp', href: whatsapp, aria: l.footer.whatsappAria },
    { label: copy.common.mapLink, href: general.mapsQuery },
  ]

  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = email.trim()
    if (!value) return setStatus({ text: blog.requiredEmail, ok: false })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setStatus({ text: blog.invalidEmail, ok: false })
    if (!consent) return setStatus({ text: blog.consentError, ok: false })
    const added = subscribe(value)
    setStatus({ text: added ? blog.newsletterSuccess : blog.newsletterDuplicate, ok: true })
    setEmail('')
    setConsent(false)
  }

  return (
    <>
      <footer className="sw-footer">
      <div className="sw-container">
        <div className="sw-footer__masthead">
          <Link to="/" className="sw-footer__wordmark" aria-label={l.nav.brandAria}>
            {brandHead}
          </Link>
          <img className="sw-footer__plate" src={classroomImages.classroom} alt="" loading="lazy" />
          <nav className="sw-footer__rail" aria-label={l.nav.aria}>
            {rail.map((item) => (
              <Link key={item.label} to={item.to}>{item.label}</Link>
            ))}
          </nav>
        </div>

        <div className="sw-footer__strip">
          <div className="sw-footer__pitch">
            <p className="sw-footer__lead">
              <strong>{taglineLead}</strong>
              {taglineRest ? ` ${taglineRest}` : null}
            </p>

            <h2 className="sw-footer__col-title">{l.footer.newsletterTitle}</h2>
            <form className="sw-footer__form" onSubmit={onSubmit} noValidate>
              <div className="sw-footer__input-row">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setStatus(null) }}
                  placeholder={l.contact.emailPlaceholder}
                  aria-label={blog.emailLabel}
                  autoComplete="email"
                  dir="ltr"
                />
                <button type="submit" aria-label={blog.subscribe}>
                  {isRtl ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </div>
              <label className="sw-footer__consent" htmlFor="footer-newsletter-consent">
                <input
                  id="footer-newsletter-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => { setConsent(event.target.checked); setStatus(null) }}
                />
                <span>{blog.consent}</span>
              </label>
              {status && (
                <p className={`sw-footer__status ${status.ok ? 'is-ok' : 'is-error'}`} role="status" aria-live="polite">
                  {status.text}
                </p>
              )}
              <p className="sw-footer__demo">{blog.newsletterDemo}</p>
            </form>
          </div>

          <div className="sw-footer__contact">
            <a className="sw-footer__phone" href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a>
            <a href={general.mapsQuery} target="_blank" rel="noreferrer">{address}</a>
            <p className="sw-footer__hours">{contact.hoursBody}</p>
          </div>

          <div className="sw-footer__social">
            {socials.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" aria-label={item.aria}>
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="sw-footer__closing">
          <button type="button" className="sw-footer__cta" id="footer-contact-cta" onClick={() => setDrawerOpen(true)}>
            {l.footer.linkContact}
            {isRtl ? <ArrowUpLeft size={22} aria-hidden="true" /> : <ArrowUpRight size={22} aria-hidden="true" />}
          </button>
          {brandTail ? (
            <span className="sw-footer__tail">
              <span className="sw-footer__wordmark sw-footer__wordmark--tail" aria-hidden="true">
                {brandTail}
              </span>
            </span>
          ) : null}
        </div>

        <div className="sw-footer__bottom">
          <span>© {new Date().getFullYear()} {general.siteName}. {l.footer.rights}</span>
          <span className="sw-footer__note">{l.footer.note}</span>
          <div className="sw-footer__legal">
            <Link to="/contact">{copy.common.contact}</Link>
            <a href={general.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
          </div>
        </div>
      </div>
    </footer>
      <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
