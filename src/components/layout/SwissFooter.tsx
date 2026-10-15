import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MapPin, Phone, Mail, MessageCircle, Instagram } from 'lucide-react'
import { getContent, type Locale } from '../../data/content'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'

export function SwissFooter() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)

  const whatsapp = whatsappHref(general.phoneHref)
  const address = general.address[locale] || general.address.fr

  return (
    <footer className="sw-footer">
      <div className="sw-container">
        <div className="sw-footer__grid">
          {/* Brand Column */}
          <div>
            <p className="sw-footer__brand-name">OMARS HOFFNUNG</p>
            <p className="sw-footer__brand-desc">{l.footer.tagline}</p>
            <div className="sw-footer__social-links">
              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="sw-footer__social-link"
                aria-label={l.footer.instagramAria}
              >
                <Instagram size={16} />
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className="sw-footer__social-link"
                aria-label={l.footer.whatsappAria}
              >
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          {/* Programs */}
          <div>
            <span className="sw-footer__col-title">{l.footer.programsTitle}</span>
            <ul className="sw-footer__links" role="list">
              <li><Link to="/courses">{l.footer.linkLevels}</Link></li>
              <li><Link to="/courses">{l.footer.linkExam}</Link></li>
              <li><Link to="/stories">{l.footer.linkStories}</Link></li>
              <li><Link to="/testimonials">{l.footer.linkReviews}</Link></li>
            </ul>
          </div>

          {/* The school */}
          <div>
            <span className="sw-footer__col-title">{l.footer.schoolTitle}</span>
            <ul className="sw-footer__links" role="list">
              <li><Link to="/about">{l.footer.linkAbout}</Link></li>
              <li><Link to="/team">{l.footer.linkTeam}</Link></li>
              <li><Link to="/blog">{l.footer.linkBlog}</Link></li>
              <li><Link to="/contact">{l.footer.linkContact}</Link></li>
              <li><Link to="/contact">{l.footer.linkSupport}</Link></li>
            </ul>
          </div>

          {/* Campus */}
          <div>
            <span className="sw-footer__col-title">{l.footer.campusTitle}</span>
            <div className="sw-footer__contact-item">
              <MapPin size={15} aria-hidden="true" />
              <span>{address}</span>
            </div>
            <div className="sw-footer__contact-item">
              <Phone size={15} aria-hidden="true" />
              <a href={general.phoneHref}>{general.phoneDisplay}</a>
            </div>
            {general.contactEmail && (
              <div className="sw-footer__contact-item">
                <Mail size={15} aria-hidden="true" />
                <a href={`mailto:${general.contactEmail}`}>{general.contactEmail}</a>
              </div>
            )}
            <div className="sw-footer__badge-pill">
              <span>{copy.contact.prompt}</span>
            </div>
          </div>
        </div>

        <div className="sw-footer__bottom">
          <span>© {new Date().getFullYear()} {general.siteName}. {l.footer.rights}</span>
          <span>{l.footer.note}</span>
        </div>
      </div>
    </footer>
  )
}
