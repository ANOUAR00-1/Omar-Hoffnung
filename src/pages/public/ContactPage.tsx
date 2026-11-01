import { useRef } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { ArrowUpRight, MapPin, Phone, Mail, MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ContactForm } from '../../components/ui/ContactForm'
import { SwissAccordion } from '../../components/ui/SwissAccordion'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'

export function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.contact, rootRef)
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const site = getContent(locale)
  const copy = getPhase4Content(locale).contact
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const whatsapp = whatsappHref(general.phoneHref)
  const address = general.address[locale] || general.address.fr

  return (
    <div className="sw-landing" ref={rootRef}>
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="contact-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.contact.heroKicker}</span>
          </div>

          <h1 id="contact-hero-title" className="sw-page-hero__title">
            {site.contact.title}
          </h1>

          <p className="sw-page-hero__lead">{site.contact.body}</p>

          <div className="sw-page-hero__actions">
            <a href={general.phoneHref} className="sw-btn--primary">
              <Phone size={16} aria-hidden="true" />
              <span>{l.contact.callCta}</span>
            </a>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="sw-btn--ghost">
              <MessageCircle size={16} aria-hidden="true" />
              <span>{l.contact.whatsappCta}</span>
            </a>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.lesson} alt={site.common.classroomAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          FORM + CONTACT DETAILS
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="contact-form-title">
        <div className="sw-container">
          <div className="sw-contact-layout">
            <div className="sw-contact-card">
              <h2 id="contact-form-title" className="sw-contact-card__title">
                {copy.formTitle}
              </h2>
              <p className="sw-contact-card__intro">{copy.formIntro}</p>

              <ContactForm idPrefix="contact" />
            </div>

            <aside className="sw-contact-panel" aria-label={l.contact.detailsTag}>
              <h2 className="sw-contact-panel__label">{l.contact.detailsTag}</h2>

              <div className="sw-contact-methods">
                {general.contactEmail && (
                  <div className="sw-contact-method">
                    <span className="sw-contact-method__icon"><Mail size={18} aria-hidden="true" /></span>
                    <div>
                      <h3>{l.contact.emailTitle}</h3>
                      <p><a href={`mailto:${general.contactEmail}`}>{general.contactEmail}</a></p>
                    </div>
                  </div>
                )}

                <div className="sw-contact-method">
                  <span className="sw-contact-method__icon"><Phone size={18} aria-hidden="true" /></span>
                  <div>
                    <h3>{copy.phoneTitle}</h3>
                    <p><a href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a></p>
                  </div>
                </div>

                <div className="sw-contact-method">
                  <span className="sw-contact-method__icon"><MapPin size={18} aria-hidden="true" /></span>
                  <div>
                    <h3>{copy.addressTitle}</h3>
                    <p>{address}</p>
                  </div>
                </div>

                <div className="sw-contact-method">
                  <span className="sw-contact-method__icon"><MessageCircle size={18} aria-hidden="true" /></span>
                  <div>
                    <h3>WhatsApp</h3>
                    <p><a href={whatsapp} target="_blank" rel="noreferrer">{l.contact.whatsappCta}</a></p>
                  </div>
                </div>
              </div>

              <div className="sw-contact-panel__hours">
                <h3 className="sw-contact-panel__subtitle">{copy.hoursTitle}</h3>
                <p className="sw-contact-panel__note">{copy.hoursBody}</p>
              </div>

              <a
                href={general.mapsQuery}
                target="_blank"
                rel="noreferrer"
                className="sw-btn--ghost sw-contact-panel__action"
              >
                <MapPin size={16} aria-hidden="true" />
                <span>{l.contact.mapCta}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FAQ
          ==================================================================== */}
      <section className="sw-faq" aria-labelledby="contact-faq-title">
        <div className="sw-container sw-container--narrow">
          <div className="sw-faq__header">
            <h2 id="contact-faq-title" className="sw-faq__title">
              {copy.faqTitle}
            </h2>
          </div>

          <SwissAccordion
            size="lg"
            defaultOpen={-1}
            items={copy.faq.map((item) => ({ title: item.question, content: item.answer }))}
          />
        </div>
      </section>
    </div>
  )
}
