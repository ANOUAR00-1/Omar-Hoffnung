import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type Locale } from '../../data/content'
import { whatsappHref } from '../../data/landingCopy'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { useSiteSettings } from '../../store/siteSettings'
import { ContactDrawer } from '../ui/ContactDrawer'

export function SwissFooter() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const isRtl = locale === 'ar'
  const { l, c: copy, p } = useLandingCopy(locale)
  const contact = p.contact
  const image = useLandingImages(locale)
  const general = useSiteSettings((state) => state.general)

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

  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      <footer className="sw-footer">
      <div className="sw-container">
        <div className="sw-footer__masthead">
          <Link to="/" className="sw-footer__wordmark" aria-label={l.nav.brandAria}>
            {brandHead}
          </Link>
          <img className="sw-footer__plate" src={image('img.footer.plate')} alt="" loading="lazy" />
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
