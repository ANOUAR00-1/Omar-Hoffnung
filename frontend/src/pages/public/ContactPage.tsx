import { useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { MapPin, Phone, Clock, ExternalLink, MessageCircle } from 'lucide-react'
import { SwissAccordion } from '../../components/ui/SwissAccordion'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { whatsappHref } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'
import { TextEffect } from '@/components/core/text-effect'

export function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.contact, rootRef)
  const locale = usePublicLocale()
  const { c, p, q } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const site = c
  const copy = p.contact
  const contact = q.contact
  const general = useSiteSettings((state) => state.general)
  const whatsapp = whatsappHref(general.phoneHref)
  const address = general.address[locale] || general.address.fr
  const [isMapActive, setIsMapActive] = useState(false)

  const sectionNodes = {
    hero: (
      <section className="geo-hero" aria-labelledby="contact-hero-title">
        <img
          className="geo-hero__photo"
          src={img('img.contact.hero')}
          alt=""
          aria-hidden="true"
          loading="eager"
        />
        <div className="geo-hero__overlay" />
        <div className="geo-container geo-hero__content">
          <span className="geo-hero__kicker">{contact.heroKicker}</span>

          <TextEffect
            per="word"
            as="h1"
            preset="slide"
            id="contact-hero-title"
            className="geo-hero__title"
          >
            {contact.heroTitleLead}
            <span className="geo-highlight">{contact.heroTitleEm}</span>
            {contact.heroTitleTail}
          </TextEffect>

          <p className="geo-hero__lead">{contact.heroLead}</p>
        </div>
      </section>
    ),
    'info-cards': (
      <section className="geo-cards-strip">
        <div className="geo-container">
          <div className="geo-cards-grid">
            {/* Card 1: Visit Us */}
            <div className="geo-card">
              <div className="geo-card__icon-wrap">
                <MapPin size={18} className="geo-card__icon" aria-hidden="true" />
              </div>
              <span className="geo-card__label">{contact.cardVisitLabel}</span>
              <p className="geo-card__value geo-card__value--bold">{address}</p>
              <span className="geo-card__sub">{site.common.school} · Agadir</span>
            </div>

            {/* Card 2: Call Us */}
            <div className="geo-card">
              <div className="geo-card__icon-wrap">
                <Phone size={18} className="geo-card__icon" aria-hidden="true" />
              </div>
              <span className="geo-card__label">{contact.cardCallLabel}</span>
              <p className="geo-card__value geo-card__value--bold">
                <a href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a>
              </p>
              <span className="geo-card__sub">{contact.cardCallSub}</span>
            </div>

            {/* Card 3: WhatsApp */}
            <div className="geo-card">
              <div className="geo-card__icon-wrap">
                <MessageCircle size={18} className="geo-card__icon" aria-hidden="true" />
              </div>
              <span className="geo-card__label">{contact.cardWhatsappLabel}</span>
              <p className="geo-card__value geo-card__value--bold">
                <a href={whatsapp} target="_blank" rel="noreferrer">{contact.cardWhatsappValue}</a>
              </p>
              <span className="geo-card__sub">{contact.cardWhatsappSub}</span>
            </div>

            {/* Card 4: Opening Hours */}
            <div className="geo-card">
              <div className="geo-card__icon-wrap">
                <Clock size={18} className="geo-card__icon" aria-hidden="true" />
              </div>
              <span className="geo-card__label">{contact.cardHoursLabel}</span>
              <p className="geo-card__value geo-card__value--bold">{contact.cardHoursValue}</p>
              <span className="geo-card__sub">{contact.cardHoursSub}</span>
            </div>
          </div>
        </div>
      </section>
    ),
    direct: (
      <section className="geo-form-section">
        <div className="geo-container">
          <div className="geo-form-section__layout">
            {/* Left Column: Title with vertical orange bar & direct contact actions */}
            <div className="geo-form-section__main">
              <div className="geo-heading">
                <span className="geo-heading__bar" aria-hidden="true" />
                <TextEffect
                  per="word"
                  as="h2"
                  preset="slide"
                  className="geo-heading__title"
                >
                  {contact.ctaTitle}
                </TextEffect>
              </div>
              <p className="geo-form-section__desc">{contact.ctaIntro}</p>

              <div className="geo-direct-actions">
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="geo-direct-btn geo-direct-btn--primary"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>{contact.ctaWhatsapp}</span>
                </a>
                <a href={general.phoneHref} className="geo-direct-btn">
                  <Phone size={18} aria-hidden="true" />
                  <span>{contact.ctaCall}</span>
                </a>
              </div>
              <p className="geo-direct-note">{contact.ctaNote}</p>
            </div>

            {/* Right Column: Contact Information side panel */}
            <aside className="geo-side-panel">
              <h3 className="geo-side-panel__kicker">{contact.panelKicker}</h3>

              <div className="geo-side-panel__items">
                {/* Call Us row */}
                <div className="geo-side-row">
                  <div className="geo-side-row__icon-wrap">
                    <Phone size={16} aria-hidden="true" />
                  </div>
                  <div className="geo-side-row__content">
                    <span className="geo-side-row__label">{contact.panelCallLabel}</span>
                    <p className="geo-side-row__value">
                      <a href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a>
                    </p>
                  </div>
                </div>

                {/* Visit Us row */}
                <div className="geo-side-row">
                  <div className="geo-side-row__icon-wrap">
                    <MapPin size={16} aria-hidden="true" />
                  </div>
                  <div className="geo-side-row__content">
                    <span className="geo-side-row__label">{contact.panelVisitLabel}</span>
                    <p className="geo-side-row__value">{address}</p>
                  </div>
                </div>

                {/* Hours row */}
                <div className="geo-side-row">
                  <div className="geo-side-row__icon-wrap">
                    <Clock size={16} aria-hidden="true" />
                  </div>
                  <div className="geo-side-row__content">
                    <span className="geo-side-row__label">{copy.hoursTitle}</span>
                    <p className="geo-side-row__value">{copy.hoursBody}</p>
                  </div>
                </div>
              </div>

              <div className="geo-side-divider" />

              <div className="geo-side-quick">
                <h4 className="geo-side-quick__title">{contact.quickTitle}</h4>
                <p className="geo-side-quick__text">{contact.quickBody}</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    ),
    map: (
      <section className="geo-map-section" aria-label={contact.mapFrameTitle}>
        <div
          className={`geo-map-frame ${isMapActive ? 'is-active' : ''}`}
          onClick={() => setIsMapActive(true)}
          onMouseLeave={() => setIsMapActive(false)}
        >
          <iframe
            title={contact.mapFrameTitle}
            className={`geo-map-iframe ${isMapActive ? 'is-interactive' : ''}`}
            src="https://maps.google.com/maps?q=Rue+Iligh+20+Cite+Salam+Agadir&t=&z=16&ie=UTF8&iwloc=&output=embed"
            loading="lazy"
          />

          {!isMapActive ? (
            <div className="geo-map-hint" aria-hidden="true">
              <span className="geo-map-hint__dot" />
              <span>{contact.mapHint}</span>
            </div>
          ) : (
            <button
              type="button"
              className="geo-map-release-btn"
              onClick={(e) => {
                e.stopPropagation()
                setIsMapActive(false)
              }}
            >
              {contact.mapLock}
            </button>
          )}

          <div className="geo-map-badge">
            <div className="geo-map-badge__icon">
              <MapPin size={22} aria-hidden="true" />
            </div>
            <div className="geo-map-badge__info">
              <strong className="geo-map-badge__name">{site.common.school}</strong>
              <span className="geo-map-badge__addr">{address}</span>
            </div>
          </div>

          <a
            href={general.mapsQuery}
            target="_blank"
            rel="noreferrer"
            className="geo-map-btn"
          >
            <span>{contact.mapOpen}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </section>
    ),
    faq: (
      <section className="geo-faq-section" aria-labelledby="contact-faq-title">
        <div className="geo-container geo-container--narrow">
          <div className="geo-faq-header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="contact-faq-title"
              className="geo-faq-title"
            >
              {copy.faqTitle}
            </TextEffect>
          </div>

          <SwissAccordion
            size="lg"
            defaultOpen={-1}
            items={copy.faq.map((item) => ({ title: item.question, content: item.answer }))}
          />
        </div>
      </section>
    ),
  }

  return (
    <div className="geo-contact-page" ref={rootRef}>
      <PageSections pageId="contact" sections={sectionNodes} />
    </div>
  )
}
