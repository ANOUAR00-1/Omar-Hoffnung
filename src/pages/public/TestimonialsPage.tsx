import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, Star, Instagram, MessageCircle } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

export function TestimonialsPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.testimonials
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const allTestimonials = useAdminContent((state) => state.records.testimonials)
  const whatsapp = whatsappHref(general.phoneHref)

  // Only learner reviews the school has actually confirmed and published are
  // shown. Nothing here is invented: no quotes, no ratings, no results.
  const reviews = useMemo(
    () =>
      allTestimonials
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, rating: record.rating, ...getLocalizedAdminText(record, locale) })),
    [allTestimonials, locale],
  )

  return (
    <div className="sw-landing">
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="testimonials-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.testimonials.heroKicker}</span>
          </div>

          <h1 id="testimonials-hero-title" className="sw-page-hero__title">
            {c.title}
          </h1>

          <p className="sw-page-hero__lead">{c.body}</p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/courses" className="sw-btn--primary">
              <span>{l.testimonials.heroPrimary}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="sw-btn--ghost">
              <span>{l.testimonials.heroSecondary}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.group} alt={copy.common.groupAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          LEARNER REVIEWS — published records, or the honest empty state
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="reviews-grid-title">
        <div className="sw-container">
          {reviews.length > 0 ? (
            <>
              <div className="sw-section-header">
                <span className="sw-section-header__tag">{l.testimonials.listTag}</span>
                <h2 id="reviews-grid-title" className="sw-section-header__title">
                  {l.testimonials.listTitle}
                </h2>
              </div>

              <div className="sw-reviews-grid">
                {reviews.map((rev) => (
                  <article key={rev.id} className="sw-review-card">
                    <div>
                      <div
                        className="sw-review-card__stars"
                        aria-label={l.testimonials.ratingAria.replace('{rating}', String(rev.rating || 5))}
                      >
                        {Array.from({ length: rev.rating || 5 }, (_, i) => (
                          <Star key={i} size={16} fill="currentColor" aria-hidden="true" />
                        ))}
                      </div>

                      <p className="sw-review-card__quote">{rev.summary || rev.body}</p>
                    </div>

                    <div style={{ paddingTop: '16px', borderTop: '1px solid var(--sw-border)' }}>
                      <h3 className="sw-review-card__author">{rev.title}</h3>
                      <span className="sw-review-card__meta">{rev.label}</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
              <div className="sw-section-header" style={{ textAlign: 'center' }}>
                <span className="sw-section-header__tag">{l.testimonials.listTag}</span>
                <h2 id="reviews-grid-title" className="sw-section-header__title">
                  {c.honestTitle}
                </h2>
              </div>
              <p
                style={{
                  fontFamily: 'var(--sw-font-body)',
                  fontSize: 'clamp(15px, 1.5vw, 18px)',
                  lineHeight: 1.7,
                  color: 'var(--sw-ink-mid)',
                  margin: '0 0 28px',
                }}
              >
                {c.honestBody}
              </p>
              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="sw-btn--primary"
              >
                <Instagram size={16} aria-hidden="true" />
                <span>{c.socialTitle}</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          CTA BAND
          ==================================================================== */}
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.testimonials.finalTag}</span>
          </div>

          <h2 className="sw-cta__title">{l.testimonials.finalTitle}</h2>

          <div className="sw-cta__actions">
            <Link to="/contact" className="sw-btn--primary">
              <span>{l.cta.booking}</span>
              <ArrowRight size={16} />
            </Link>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="sw-btn--whatsapp">
              <MessageCircle size={16} aria-hidden="true" />
              <span>{l.cta.whatsapp}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
