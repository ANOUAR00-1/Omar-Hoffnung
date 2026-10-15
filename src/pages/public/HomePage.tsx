import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  MessageCircle,
  Users,
} from 'lucide-react'
import { getContent, heroImages, type Locale } from '../../data/content'
import { heroSlides } from '../../data/heroSlides'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

/* Showcase imagery — swap for real school photography when available. */
const IMG_CLASSROOM =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1600&q=85'
const IMG_STUDY_DESK =
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=85'
const IMG_STUDENTS =
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=85'
const IMG_BOOKS =
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=85'

/** Tracks the user's motion preference and keeps it in sync with the OS. */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export function HomePage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const heroOverrides = useAdminContent((state) => state.heroOverrides)
  const testimonialRecords = useAdminContent((state) => state.records.testimonials)

  const reducedMotion = usePrefersReducedMotion()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [zoomScale, setZoomScale] = useState(1)
  const [scrollParallax, setScrollParallax] = useState(0)
  const heroRef = useRef<HTMLElement>(null)

  // Hero copy comes from the trilingual heroSlides data; the admin "Content"
  // editor overrides the first slide so the panel is actually wired to the site.
  const slides = useMemo(() => {
    const base = heroSlides[locale]
    const override = heroOverrides[locale]
    if (!override) return base
    return base.map((slide, index) =>
      index === 0
        ? {
            ...slide,
            titleLead: override.titleLead || slide.titleLead,
            titleAccent: override.titleAccent || slide.titleAccent,
            body: override.body ? [{ text: override.body }] : slide.body,
          }
        : slide,
    )
  }, [locale, heroOverrides])

  // Scroll zoom + parallax on the hero backdrop. Skipped entirely when the
  // visitor prefers reduced motion.
  useEffect(() => {
    if (reducedMotion) return
    let rafId: number
    const handleScroll = () => {
      rafId = requestAnimationFrame(() => {
        const scrollY = window.scrollY
        const heroHeight = heroRef.current?.offsetHeight || 800
        if (scrollY <= heroHeight * 1.5) {
          const progress = Math.min(1.5, Math.max(0, scrollY / heroHeight))
          setZoomScale(Number((1 + progress * 0.28).toFixed(4)))
          setScrollParallax(Number((progress * 40).toFixed(1)))
        }
      })
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(rafId)
    }
  }, [reducedMotion])

  // Auto-advance stops for reduced motion and as soon as the visitor takes over.
  useEffect(() => {
    if (reducedMotion || !autoPlay) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [reducedMotion, autoPlay, slides.length])

  const goToSlide = useCallback((index: number) => {
    setAutoPlay(false)
    setCurrentSlide(index)
  }, [])

  const handlePrevSlide = useCallback(() => {
    setAutoPlay(false)
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : slides.length - 1))
  }, [slides.length])

  const handleNextSlide = useCallback(() => {
    setAutoPlay(false)
    setCurrentSlide((prev) => (prev < slides.length - 1 ? prev + 1 : 0))
  }, [slides.length])

  const currentSlideData = slides[currentSlide]
  const slideBodyText = currentSlideData.body.map((part) => part.text).join('')

  // Only confirmed learner reviews are published — see PRODUCT.md. Until the
  // school adds real ones, the section shows the honest "coming soon" state.
  const testimonials = useMemo(
    () =>
      testimonialRecords
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, rating: record.rating, ...getLocalizedAdminText(record, locale) })),
    [testimonialRecords, locale],
  )
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  const handlePrevTestimonial = useCallback(() => {
    setActiveTestimonial((prev) => (prev > 0 ? prev - 1 : testimonials.length - 1))
  }, [testimonials.length])

  const handleNextTestimonial = useCallback(() => {
    setActiveTestimonial((prev) => (prev < testimonials.length - 1 ? prev + 1 : 0))
  }, [testimonials.length])

  const whatsapp = whatsappHref(general.phoneHref)

  return (
    <div className="sw-landing">
      {/* ====================================================================
          HERO — trilingual slides from heroSlides, admin-overridable
          ==================================================================== */}
      <section ref={heroRef} className="sw-hero" aria-labelledby="hero-heading">
        <div className="sw-hero__bg-viewport" aria-hidden="true">
          <div
            className="sw-hero__bg-zoom-canvas"
            style={{ transform: `scale(${zoomScale}) translateY(${scrollParallax}px)` }}
          >
            {slides.map((slide, index) => (
              <div
                key={`${locale}-${index}`}
                className={`sw-hero__slide-bg ${index === currentSlide ? 'sw-hero__slide-bg--active' : ''}`}
              >
                <img src={heroImages[slide.image]} alt="" loading={index === 0 ? 'eager' : 'lazy'} />
              </div>
            ))}
          </div>
          <div className="sw-hero__overlay" />
          <div className="sw-hero__grain" />
        </div>

        <div className="sw-container sw-hero__content-wrap">
          <div
            key={currentSlide}
            id="hero-panel"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={`hero-tab-${currentSlide}`}
            className="sw-hero__slide-content"
          >
            <div className="sw-hero__tag">
              <span className="sw-hero__tag-dot" />
              {/* Numeric-first string: isolate it LTR so bidi keeps "01" before the label. */}
              <span dir="ltr">{`0${currentSlide + 1} / ${currentSlideData.photoLabel}`}</span>
            </div>

            <h1 id="hero-heading" className="sw-hero__didone-title">
              <span className="sw-didone-line-mask">
                <span className="sw-didone-line sw-didone-line--1">{currentSlideData.titleLead}</span>
              </span>
              <span className="sw-didone-line-mask">
                <span className="sw-didone-line sw-didone-line--italic">{currentSlideData.titleAccent}</span>
              </span>
              <span className="sw-didone-line-mask">
                <span className="sw-didone-line sw-didone-line--3">{currentSlideData.note}</span>
              </span>
            </h1>

            <p className="sw-hero__desc">{slideBodyText}</p>

            <div className="sw-hero__actions">
              <Link to={currentSlideData.primaryTo} className="sw-btn--primary" id={`hero-cta-primary-${currentSlide}`}>
                <span>{currentSlideData.primary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to={currentSlideData.secondaryTo} className="sw-btn--ghost" id={`hero-cta-secondary-${currentSlide}`}>
                <span>{currentSlideData.secondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="sw-hero__bottom-bar">
            <div className="sw-hero__tabs" role="tablist" aria-label={l.home.heroTabsAria}>
              {slides.map((slide, idx) => (
                <button
                  key={`tab-${locale}-${idx}`}
                  type="button"
                  role="tab"
                  id={`hero-tab-${idx}`}
                  aria-selected={idx === currentSlide}
                  aria-controls="hero-panel"
                  onClick={() => goToSlide(idx)}
                  className={`sw-hero__tab ${idx === currentSlide ? 'sw-hero__tab--active' : ''}`}
                >
                  <span className="sw-hero__tab-header">
                    <span className="sw-hero__tab-num">0{idx + 1}</span>
                    <span>{slide.photoLabel}</span>
                  </span>
                  <div className="sw-hero__tab-progress-track">
                    <div
                      key={`progress-${idx}-${currentSlide === idx && autoPlay && !reducedMotion ? 'active' : 'idle'}`}
                      className="sw-hero__tab-progress-bar"
                      style={{ width: idx < currentSlide ? '100%' : undefined }}
                    />
                  </div>
                </button>
              ))}
            </div>

            <div className="sw-hero__nav-controls">
              <span className="sw-hero__counter" dir="ltr">
                <strong>0{currentSlide + 1}</strong> / 0{slides.length}
              </span>
              <button
                type="button"
                onClick={handlePrevSlide}
                className="sw-hero__nav-btn"
                aria-label={l.home.prevSlide}
                id="hero-btn-prev"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                className="sw-hero__nav-btn"
                aria-label={l.home.nextSlide}
                id="hero-btn-next"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FACTS STRIP — verifiable facts only (no invented figures)
          ==================================================================== */}
      <section className="pk-stats-strip" aria-label={l.stats.aria}>
        <div className="pk-container">
          <div className="pk-stats-strip__grid">
            <div className="pk-stats-strip__item">
              <span className="pk-stats-strip__val">{l.stats.levels}</span>
              <span className="pk-stats-strip__lbl">{l.stats.levelsLabel}</span>
            </div>
            <div className="pk-stats-strip__divider" />
            <div className="pk-stats-strip__item">
              <span className="pk-stats-strip__val">{general.city}</span>
              <span className="pk-stats-strip__lbl">{l.stats.placeLabel}</span>
            </div>
            <div className="pk-stats-strip__divider" />
            <div className="pk-stats-strip__item">
              <span className="pk-stats-strip__val">{l.stats.framework}</span>
              <span className="pk-stats-strip__lbl">{l.stats.frameworkLabel}</span>
            </div>
            <div className="pk-stats-strip__divider" />
            <div className="pk-stats-strip__item">
              <span className="pk-stats-strip__val">{l.stats.languages}</span>
              <span className="pk-stats-strip__lbl">{l.stats.languagesLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          APPROACH — the school's three values, in its own words
          ==================================================================== */}
      <section className="pk-philosophy" aria-labelledby="philosophy-heading">
        <div className="pk-container">
          <div className="pk-philosophy__inner">
            <div className="pk-philosophy__left">
              <span className="pk-eyebrow">{l.home.philosophyTag}</span>
              <h2 id="philosophy-heading" className="pk-philosophy__headline">
                {copy.about.title}
              </h2>
            </div>
            <div className="pk-philosophy__right">
              {copy.about.values.map((value, index) => (
                <div className="pk-philosophy__col" key={value.title}>
                  <span className="pk-philosophy__num">0{index + 1}</span>
                  <h3>{value.title}</h3>
                  <p>{value.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SHOWCASE — editorial image grid
          ==================================================================== */}
      <section className="pk-showcase" aria-label={l.home.showcaseTitle}>
        <div className="pk-container">
          <div className="pk-showcase__header">
            <div>
              <span className="pk-eyebrow">{l.home.showcaseTag}</span>
              <h2 className="pk-showcase__title">
                {l.home.showcaseTitle}
              </h2>
            </div>
            <Link to="/stories" className="pk-showcase__link" id="showcase-view-all">
              {l.home.showcaseLink}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="pk-showcase__grid">
            <div className="pk-img-card pk-img-card--rect-lg" tabIndex={0} aria-label={l.home.showcaseImg1}>
              <img src={IMG_CLASSROOM} alt={l.home.showcaseImg1Alt} loading="lazy" />
              <span className="pk-img-card__label">{l.home.showcaseImg1}</span>
            </div>

            <div className="pk-img-card pk-img-card--pill" tabIndex={0} aria-label={l.home.showcaseImg2Badge}>
              <img src={IMG_STUDY_DESK} alt={l.home.showcaseImg2Alt} loading="lazy" />
              <div className="pk-pill-badge" aria-hidden="true">{l.home.showcaseImg2Badge}</div>
            </div>

            <div className="pk-img-card pk-img-card--circle" tabIndex={0} aria-label={copy.common.studentsAlt}>
              <img src={IMG_STUDENTS} alt={l.home.showcaseImg3Alt} loading="lazy" />
            </div>

            <div className="pk-img-card pk-img-card--rect-wide" tabIndex={0} aria-label={l.home.showcaseImg4}>
              <img src={IMG_BOOKS} alt={l.home.showcaseImg4Alt} loading="lazy" />
              <span className="pk-img-card__label">{l.home.showcaseImg4}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          PROGRAMS — what the school actually offers
          ==================================================================== */}
      <section className="pk-services" aria-labelledby="services-heading">
        <div className="pk-container">
          <div className="pk-section-header pk-section-header--center">
            <span className="pk-eyebrow">{l.home.servicesTag}</span>
            <h2 className="pk-section-title" id="services-heading">{l.home.servicesTitle}</h2>
          </div>

          <div className="pk-services__grid">
            <div className="pk-service-card">
              <div className="pk-service-card__icon" aria-hidden="true">
                <Users size={22} />
              </div>
              <h3 className="pk-service-card__title">{l.home.service1Title}</h3>
              <p className="pk-service-card__body">{l.home.service1Body}</p>
              <Link to="/courses" className="pk-service-card__cta" id="service-cta-courses">
                {l.home.service1Cta}
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="pk-service-card">
              <div className="pk-service-card__icon" aria-hidden="true">
                <Award size={22} />
              </div>
              <h3 className="pk-service-card__title">{l.home.service2Title}</h3>
              <p className="pk-service-card__body">{l.home.service2Body}</p>
              <Link to="/courses" className="pk-service-card__cta" id="service-cta-exams">
                {l.home.service2Cta}
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="pk-service-card pk-service-card--lime">
              <div className="pk-service-card__icon pk-service-card__icon--dark" aria-hidden="true">
                <GraduationCap size={22} />
              </div>
              <h3 className="pk-service-card__title">{l.home.service3Title}</h3>
              <p className="pk-service-card__body">{l.home.service3Body}</p>
              <Link to="/contact" className="pk-service-card__cta pk-service-card__cta--dark" id="service-cta-guidance">
                {l.home.service3Cta}
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          HOW IT WORKS — the real first steps, from the courses copy
          ==================================================================== */}
      <section className="pk-process" aria-labelledby="process-heading">
        <div className="pk-container">
          <div className="pk-process__header">
            <div>
              <span className="pk-eyebrow pk-eyebrow--dim">{l.home.processTag}</span>
              <h2 className="pk-process__title" id="process-heading">
                {l.home.processTitle.split('\n').map((line) => (
                  <span key={line}>{line}<br /></span>
                ))}
              </h2>
            </div>
            <p className="pk-process__desc">{copy.courses.methodBody}</p>
          </div>

          <div className="pk-process__steps">
            {copy.courses.methods.map((method, index) => (
              <div className="pk-process__step" key={method.title}>
                <span className="pk-process__num">0{index + 1}</span>
                <h4>{method.title}</h4>
                <p>{method.body}</p>
              </div>
            ))}
            <div className="pk-process__step">
              <span className="pk-process__num">04</span>
              <h4>{l.home.processStep4Title}</h4>
              <p>{l.home.processStep4Body}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          LEARNER WORDS — published records only, honest empty state otherwise
          ==================================================================== */}
      <section className="pk-testimonials" aria-labelledby="testimonials-heading">
        <div className="pk-container">
          <div className="pk-section-header pk-section-header--center">
            <span className="pk-eyebrow">{l.home.testimonialsTag}</span>
            <h2 className="pk-section-title" id="testimonials-heading">
              {testimonials.length > 0 ? copy.testimonials.title : l.home.testimonialsTitle}
            </h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="sw-fan-wrapper">
              <button
                type="button"
                className="pk-nav-btn"
                onClick={handlePrevTestimonial}
                aria-label={l.home.prevTestimonial}
                id="testimonial-prev"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="sw-fan-stage" role="list" aria-label={l.home.testimonialsAria}>
                {testimonials.map((item, index) => {
                  const total = testimonials.length
                  let diff = index - activeTestimonial
                  if (diff > total / 2) diff -= total
                  if (diff < -total / 2) diff += total

                  const isHidden = Math.abs(diff) > 2
                  const translateX = diff * 170
                  const rotateZ = diff * 4.5
                  const scale = diff === 0 ? 1 : 1 - Math.abs(diff) * 0.1
                  const zIndex = 10 - Math.abs(diff) * 2
                  const opacity = isHidden ? 0 : diff === 0 ? 1 : Math.abs(diff) === 1 ? 0.7 : 0.35

                  return (
                    <div
                      key={item.id}
                      role="listitem"
                      className="pk-fan-card"
                      style={{
                        transform: `translateX(${translateX}px) rotateZ(${rotateZ}deg) scale(${scale})`,
                        zIndex,
                        opacity,
                        pointerEvents: isHidden ? 'none' : 'auto',
                      }}
                      onClick={() => setActiveTestimonial(index)}
                    >
                      <p className="pk-fan-card__quote">{item.summary || item.body}</p>
                      <div className="pk-fan-card__author">
                        <div className="pk-fan-card__name">{item.title}</div>
                        <div className="pk-fan-card__role">{item.label}</div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <button
                type="button"
                className="pk-nav-btn"
                onClick={handleNextTestimonial}
                aria-label={l.home.nextTestimonial}
                id="testimonial-next"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          ) : (
            <div style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }}>
              <p
                style={{
                  fontFamily: 'var(--sw-font-body)',
                  fontSize: 'clamp(15px, 1.5vw, 18px)',
                  lineHeight: 1.7,
                  color: 'var(--sw-ink-mid)',
                  margin: '0 0 28px',
                }}
              >
                {copy.testimonials.honestBody}
              </p>
              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="pk-btn--lime"
                id="testimonials-instagram"
              >
                <MessageCircle size={16} />
                {l.home.testimonialsCta}
              </a>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          FAQ — the school's own questions and answers
          ==================================================================== */}
      <section className="pk-faq" aria-labelledby="faq-heading">
        <div className="pk-container">
          <div className="pk-faq__layout">
            <div className="pk-faq__left">
              <span className="pk-eyebrow">{l.home.faqTag}</span>
              <h2 className="pk-section-title" id="faq-heading">
                {l.home.faqTitle}
              </h2>
              <Link to="/contact" className="pk-btn--lime" id="faq-cta" style={{ marginTop: '32px' }}>
                {l.home.faqCta}
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="pk-faq__list">
              {copy.courses.faq.map((item, index) => (
                <details className="pk-faq__item" key={item.q} open={index === 0}>
                  <summary>
                    <span>{item.q}</span>
                    <span className="pk-faq__plus" aria-hidden="true" />
                  </summary>
                  <div className="pk-faq__answer">{item.a}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FINAL CTA — parchment-dark band, real contact routes
          ==================================================================== */}
      <section className="pk-cta" aria-labelledby="cta-heading">
        <div className="pk-container">
          <div className="pk-cta__inner">
            <div className="pk-cta__text">
              <span className="pk-eyebrow pk-eyebrow--dim">{l.cta.ready}</span>
              <h2 className="pk-cta__title" id="cta-heading">
                {copy.home.ctaTitle}
              </h2>
              <p className="pk-cta__body">{copy.home.ctaBody}</p>
            </div>
            <div className="pk-cta__actions">
              <Link to="/contact" className="pk-btn--dark" id="cta-btn-rdv">
                <span>{l.cta.booking}</span>
                <ArrowRight size={16} />
              </Link>
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                className="pk-btn--outline-dark"
                id="cta-btn-whatsapp"
              >
                <MessageCircle size={16} />
                <span>{l.cta.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
