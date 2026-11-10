import { useEffect, useMemo, useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Star, Instagram, MessageCircle, X } from 'lucide-react'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'
import { playableVideos, type VideoTestimonial } from '../../data/videoTestimonials'
import { youtubeVideoId } from '../../lib/youtube'
import { TextEffect } from '@/components/core/text-effect'

export function TestimonialsPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.testimonials, rootRef)
  const locale = usePublicLocale()
  const { l, c: contentCopy, v } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const c = contentCopy.testimonials
  const general = useSiteSettings((state) => state.general)
  const allTestimonials = useAdminContent((state) => state.records.testimonials)
  const whatsapp = whatsappHref(general.phoneHref)
  const [activeVideo, setActiveVideo] = useState<VideoTestimonial | null>(null)
  const activeVideoId = activeVideo ? youtubeVideoId(activeVideo.youtubeId) : ''
  const videoHeader = v.header
  const videoEntries = v.entries
  const hasPlayableVideo = playableVideos(videoEntries).length > 0

  useEffect(() => {
    if (!activeVideo) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeVideo])

  // Only learner reviews the school has actually confirmed and published are
  // shown. Nothing here is invented: no quotes, no ratings, no results.
  const reviews = useMemo(
    () =>
      allTestimonials
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, rating: record.rating, ...getLocalizedAdminText(record, locale) })),
    [allTestimonials, locale],
  )

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="testimonials-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.testimonials.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="testimonials-hero-title"
              className="sw-page-hero__title"
            >
              {c.title}
            </TextEffect>

            <p className="sw-page-hero__lead">{c.body}</p>

            <div className="sw-page-hero__actions">
              <Link to="/courses" className="sw-btn--primary">
                <span>{l.testimonials.heroPrimary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="sw-btn--ghost">
                <span>{l.testimonials.heroSecondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.testimonials.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    reviews: (
      <section className="sw-section" aria-labelledby="reviews-grid-title">
        <div className="sw-container">
          {reviews.length > 0 ? (
            <>
              <div className="sw-section-header">
                <span className="sw-section-header__tag">{l.testimonials.listTag}</span>
                <TextEffect
                  per="word"
                  as="h2"
                  preset="slide"
                  id="reviews-grid-title"
                  className="sw-section-header__title"
                >
                  {l.testimonials.listTitle}
                </TextEffect>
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

                    <div className="sw-card-footer">
                      <h3 className="sw-review-card__author">{rev.title}</h3>
                      <span className="sw-review-card__meta">{rev.label}</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="sw-empty-state">
              <div className="sw-section-header sw-section-header--center">
                <span className="sw-section-header__tag">{l.testimonials.listTag}</span>
                <TextEffect
                  per="word"
                  as="h2"
                  preset="slide"
                  id="reviews-grid-title"
                  className="sw-section-header__title"
                >
                  {c.honestTitle}
                </TextEffect>
              </div>
              <p className="sw-empty-body">{c.honestBody}</p>
              <a href={general.instagramUrl} target="_blank" rel="noreferrer" className="sw-btn--primary">
                <Instagram size={16} aria-hidden="true" />
                <span>{c.socialTitle}</span>
              </a>
            </div>
          )}
        </div>
      </section>
    ),
    video: hasPlayableVideo ? (
      <section className="pk-video-testimonials" aria-labelledby="video-testimonials-title">
        <div className="sw-container">
          <div className="pk-video-testimonials__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="video-testimonials-title"
              className="pk-video-testimonials__title"
            >
              {videoHeader.title}
            </TextEffect>
            <p className="pk-video-testimonials__subtitle">
              {videoHeader.subtitle}
            </p>
          </div>

          <div className="pk-video-testimonials__grid">
            {videoEntries.map((item, index) => (
              youtubeVideoId(item.youtubeId) === '' ? null :
              <button
                key={item.id}
                type="button"
                className="pk-video-card"
                onClick={() => setActiveVideo(item)}
                aria-label={[item.name, item.level].filter(Boolean).join(' - ') || videoHeader.title}
              >
                <span className="pk-video-card__media">
                  <img
                    src={img(`img.video.${index}`)}
                    alt={item.name}
                    className="pk-video-card__img"
                    loading="lazy"
                    width={400}
                    height={500}
                  />
                  <span className="pk-video-card__play" aria-hidden="true">
                    <span className="pk-video-card__play-icon" />
                  </span>
                </span>

                <span className="pk-video-card__info">
                  <span className="pk-video-card__name">{item.name}</span>
                  <span className="pk-video-card__level">{item.level}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    cta: (
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.testimonials.finalTag}</span>
          </div>

          <TextEffect per="word" as="h2" preset="slide" className="sw-cta__title">
            {l.testimonials.finalTitle}
          </TextEffect>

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
    ),
  }

  return (
    <div className="sw-landing" ref={rootRef}>
      <PageSections pageId="testimonials" sections={sectionNodes} />

      {/* ====================================================================
          VIDEO MODAL DIALOG — follows the plates, not the page composition
          ==================================================================== */}
      {activeVideo && (
        <div
          className="pk-video-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.name || videoHeader.title}
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="pk-video-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pk-video-modal-close"
              onClick={() => setActiveVideo(null)}
              aria-label={videoHeader.closeLabel}
            >
              <X size={20} />
            </button>

            <div className="pk-video-modal-player">
              {activeVideoId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=1`}
                  title={activeVideo.name || videoHeader.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="pk-video-modal-placeholder">
                  <span className="pk-video-modal-placeholder__badge">{activeVideo.level}</span>
                  <h3 className="pk-video-modal-placeholder__title">{activeVideo.name}</h3>
                  <p className="pk-video-modal-placeholder__text">
                    {videoHeader.placeholderBody}
                  </p>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="sw-btn--primary"
                    style={{ background: 'var(--ax-gold-fill)', color: 'var(--ax-ink)' }}
                  >
                    <MessageCircle size={16} />
                    <span>{l.cta.whatsapp}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="pk-video-modal-meta">
              <span className="pk-video-modal-meta__name">{activeVideo.name}</span>
              <span className="pk-video-modal-meta__level">{activeVideo.level}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
