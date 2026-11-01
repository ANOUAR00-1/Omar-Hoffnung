import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { mountScrollWorld } from '../../lib/scrollWorld'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BookOpenCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  HeartHandshake,
  Languages,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { SwissAccordion } from '../../components/ui/SwissAccordion'
import { SwissAccentTitle } from '../../components/ui/SwissAccentTitle'
import { getContent, classroomImages, heroImages, type Locale } from '../../data/content'
import { seedDemoRecords } from '../../data/demoRecords'
import { heroSlides } from '../../data/heroSlides'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getPhase4Content } from '../../data/phase4'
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

const PROCESS_IMAGES = [classroomImages.group, classroomImages.lesson, classroomImages.classroom, IMG_BOOKS]

const DIFFERENCE_ICONS = [MapPin, HeartHandshake, BookOpenCheck, MessageCircle]

const DECK_TINTS = [
  'var(--sw-deck-tint-1)',
  'var(--sw-deck-tint-2)',
  'var(--sw-deck-tint-3)',
  'var(--sw-deck-tint-4)',
  'var(--sw-deck-tint-5)',
  'var(--sw-deck-tint-6)',
  'var(--sw-deck-tint-7)',
]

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

gsap.registerPlugin(useGSAP)

export function HomePage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const l = getLandingCopy(locale)
  const contact = getPhase4Content(locale).contact
  // Arabic mirrors the deck: the fan and its arrow glyphs flip with the page.
  const isRtl = locale === 'ar'
  const general = useSiteSettings((state) => state.general)
  const address = general.address[locale] || general.address.fr
  const heroOverrides = useAdminContent((state) => state.heroOverrides)
  const testimonialRecords = useAdminContent((state) => state.records.testimonials)

  const reducedMotion = usePrefersReducedMotion()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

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
            // Keep the authored highlight parts until the admin actually
            // changes the copy; the seeded override repeats the same text.
            body: override.body && override.body !== slide.body.map((part) => part.text).join('')
              ? [{ text: override.body }]
              : slide.body,
          }
        : slide,
    )
  }, [locale, heroOverrides])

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

  // Only confirmed learner reviews are published — see PRODUCT.md. Until the
  // school adds real ones, the section shows the honest "coming soon" state.
  const publishedTestimonials = useMemo(
    () =>
      testimonialRecords
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, rating: record.rating, ...getLocalizedAdminText(record, locale) })),
    [testimonialRecords, locale],
  )
  // Local preview: the seeded examples let the deck design be inspected before
  // the school publishes approved reviews. Production builds never take this
  // branch, so no example quote can reach the live site.
  const previewTestimonials = useMemo(() => {
    if (!import.meta.env.DEV || publishedTestimonials.length > 0) return []
    return seedDemoRecords().testimonials.map((record) => ({
      id: record.id,
      rating: record.rating,
      ...getLocalizedAdminText(record, locale),
    }))
  }, [locale, publishedTestimonials.length])
  const testimonials = publishedTestimonials.length > 0 ? publishedTestimonials : previewTestimonials
  const isPreview = publishedTestimonials.length === 0 && testimonials.length > 0
  const [activeTestimonial, setActiveTestimonial] = useState(0)
  useEffect(() => {
    setActiveTestimonial(0)
  }, [testimonials.length])

  const handlePrevTestimonial = useCallback(() => {
    setActiveTestimonial((prev) => (prev > 0 ? prev - 1 : testimonials.length - 1))
  }, [testimonials.length])

  const handleNextTestimonial = useCallback(() => {
    setActiveTestimonial((prev) => (prev < testimonials.length - 1 ? prev + 1 : 0))
  }, [testimonials.length])

  const whatsapp = whatsappHref(general.phoneHref)

  // The reference sets the band title in two tones; the last word carries the metal.
  const servicesTitleWords = l.home.servicesTitle.split(' ')
  const servicesTitleLead = servicesTitleWords.slice(0, -1).join(' ')
  const servicesTitleAccent = servicesTitleWords.at(-1) ?? ''

  // The landing beats mount once per direction; the shell owns Lenis, the
  // conductor and the footer payoff, so this only choreographs the route.
  const landingRef = useRef<HTMLDivElement>(null)
  useGSAP(() => mountScrollWorld(landingRef.current, { isRtl }), { scope: landingRef, dependencies: [isRtl] })

  return (
    <div className="sw-landing" ref={landingRef}>
      {/* ====================================================================
          HERO — trilingual slides from heroSlides, admin-overridable
          ==================================================================== */}
      <section className="sw-hero" aria-labelledby="hero-heading">
        <div className="sw-container sw-hero__inner">
          <div className="sw-hero__copy">
            <div
              key={currentSlide}
              id="hero-panel"
              role="tabpanel"
              tabIndex={0}
              aria-labelledby={`hero-tab-${currentSlide}`}
              className="sw-hero__slide-content"
            >
              <h1 id="hero-heading" className="sw-hero__didone-title">
                <span className="sw-didone-line-mask">
                  <span className="sw-didone-line sw-didone-line--1">{currentSlideData.titleLead}</span>
                </span>
                <span className="sw-didone-line-mask">
                  <span className="sw-didone-line sw-didone-line--italic">{currentSlideData.titleAccent}</span>
                </span>
              </h1>

              <p className="sw-hero__desc">
                {currentSlideData.body.map((part, index) =>
                  part.highlight ? (
                    <mark className="sw-hero__highlight" key={index}>{part.text}</mark>
                  ) : (
                    <span key={index}>{part.text}</span>
                  ),
                )}
              </p>

              <div className="sw-hero__actions">
                <Link to={currentSlideData.primaryTo} className="sw-btn--primary" id={`hero-cta-primary-${currentSlide}`}>
                  <span>{currentSlideData.primary}</span>
                  {isRtl ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </Link>
                <Link to={currentSlideData.secondaryTo} className="sw-btn--ghost" id={`hero-cta-secondary-${currentSlide}`}>
                  <span>{currentSlideData.secondary}</span>
                  {isRtl ? <ArrowUpLeft size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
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
                      <span className="visually-hidden">{slide.photoLabel}</span>
                    </span>
                    <div className="sw-hero__tab-progress-track" aria-hidden="true">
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
                  className="sw-hero__side-btn sw-hero__side-btn--prev"
                  aria-label={l.home.prevSlide}
                  id="hero-btn-prev"
                >
                  {isRtl ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  className="sw-hero__side-btn sw-hero__side-btn--next"
                  aria-label={l.home.nextSlide}
                  id="hero-btn-next"
                >
                  {isRtl ? <ChevronLeft size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>

          <div className="sw-hero__visual">
            <span className="sw-hero__visual-stack" aria-hidden="true" />
            <div className="sw-hero__photo-card" aria-hidden="true">
              {slides.map((slide, index) => (
                <img
                  key={`${locale}-${index}`}
                  src={heroImages[slide.image]}
                  alt=""
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className={index === currentSlide ? 'is-active' : ''}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FACTS — verifiable facts only (no invented figures), overlapping
          the hero fold like a set of record cards
          ==================================================================== */}
      <section className="pk-stats-strip" aria-label={l.stats.aria}>
        <div className="sw-container">
          <div className="pk-stats-strip__grid">
            <div className="pk-stat-card">
              <GraduationCap size={24} aria-hidden="true" />
              <span className="pk-stat-card__val">{l.stats.levels}</span>
              <span className="pk-stat-card__lbl">{l.stats.levelsLabel}</span>
            </div>
            <div className="pk-stat-card">
              <MapPin size={24} aria-hidden="true" />
              <span className="pk-stat-card__val">{general.city}</span>
              <span className="pk-stat-card__lbl">{l.stats.placeLabel}</span>
            </div>
            <div className="pk-stat-card">
              <BookOpenCheck size={24} aria-hidden="true" />
              <span className="pk-stat-card__val">{l.stats.framework}</span>
              <span className="pk-stat-card__lbl">{l.stats.frameworkLabel}</span>
            </div>
            <div className="pk-stat-card">
              <Languages size={24} aria-hidden="true" />
              <span className="pk-stat-card__val">{l.stats.languages}</span>
              <span className="pk-stat-card__lbl">{l.stats.languagesLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          ABOUT — mission panel and the Omars Hoffnung difference
          ==================================================================== */}
      <section className="sw-about-omars" aria-labelledby="about-heading">
        <div className="sw-container">
          <div className="sw-about-omars__header">
            <span className="sw-about-omars__bar" aria-hidden="true" />
            <div>
              <h2 id="about-heading" className="sw-about-omars__title">
                {l.home.aboutSectionTitleLead}
                {!l.home.aboutSectionTitleLead.endsWith('’') && !l.home.aboutSectionTitleLead.endsWith("'")
                  ? ' '
                  : null}
                <span className="sw-about-omars__accent">{l.home.aboutSectionTitleAccent}</span>
              </h2>
              <p className="sw-about-omars__subtitle">{l.home.aboutSectionSubtitle}</p>
            </div>
          </div>

          <div className="sw-about-omars__mission">
            <h3>{l.home.missionTitle}</h3>
            <p>{l.home.missionBody}</p>
          </div>

          <div className="sw-about-omars__difference">
            <div className="sw-about-omars__difference-copy">
              <h3 className="sw-about-omars__difference-title">
                {l.home.differenceTitleLead}{' '}
                <span className="sw-about-omars__accent">{l.home.differenceTitleAccent}</span>
                {l.home.differenceTitleTail}
              </h3>
              <p className="sw-about-omars__difference-body">{l.home.differenceBody}</p>
            </div>

            <div className="sw-about-omars__cards">
              {l.home.differenceItems.map((item, index) => {
                const Icon = DIFFERENCE_ICONS[index] ?? MapPin
                return (
                  <article className="sw-about-omars__card" key={item.title}>
                    <span className="sw-about-omars__icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h4 className="sw-about-omars__card-title">{item.title}</h4>
                      <p className="sw-about-omars__card-body">{item.body}</p>
                    </div>
                  </article>
                )
              })}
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
          <div className="pk-services__header">
            <h2 className="pk-section-title" id="services-heading">
              {servicesTitleLead} <span className="pk-services__accent">{servicesTitleAccent}</span>
            </h2>
            <ChevronDown className="pk-services__mark" size={20} aria-hidden="true" />
          </div>

          <div className="pk-services__grid">
            {[
              {
                id: 'service-cta-courses',
                title: l.home.service1Title,
                body: l.home.service1Body,
                cta: l.home.service1Cta,
                to: '/courses',
              },
              {
                id: 'service-cta-exams',
                title: l.home.service2Title,
                body: l.home.service2Body,
                cta: l.home.service2Cta,
                to: '/courses',
              },
              {
                id: 'service-cta-guidance',
                title: l.home.service3Title,
                body: l.home.service3Body,
                cta: l.home.service3Cta,
                to: '/contact',
              },
            ].map((service, index) => (
              <article
                key={service.id}
                className={index === 2 ? 'pk-service-card pk-service-card--wide' : 'pk-service-card'}
              >
                <div className="pk-service-card__head">
                  <h3 className="pk-service-card__title">{service.title}</h3>
                  <span className="pk-service-card__num" dir="ltr" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="pk-service-card__body">{service.body}</p>
                <Link to={service.to} className="pk-service-card__cta" id={service.id}>
                  {service.cta}
                  {isRtl ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          WHY OMARS HOFFNUNG — split editorial manifesto
          ==================================================================== */}
      <section className="sw-why" aria-labelledby="why-heading">
        <div className="sw-container sw-why__inner">
          <div className="sw-why__header">
            <div className="sw-why__heading">
              <span className="sw-why__heading-bar" aria-hidden="true" />
              <div>
                <h2 id="why-heading" className="sw-why__title">
                  {l.home.whyTitleLead}{' '}
                  <span className="sw-why__title-accent">{l.home.whyTitleAccent}</span>
                </h2>
                <p className="sw-why__subtitle">{l.home.whySubtitle}</p>
              </div>
            </div>
            <p className="sw-why__body">{l.home.whyBody}</p>
          </div>

          <div className="sw-why__layout">
            <ol className="sw-why__list">
              {l.home.whyItems.map((item, index) => (
                <li className="sw-why__item" key={item.title}>
                  <span className="sw-why__item-bar" aria-hidden="true" />
                  <span className="sw-why__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="sw-why__item-copy">
                    <h3 className="sw-why__item-title">{item.title}</h3>
                    <p className="sw-why__item-body">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <aside className="sw-why__panel" aria-label={l.home.whyPanelLabel}>
              <div className="sw-why__panel-progress" aria-hidden="true">
                <span className="sw-why__panel-progress-fill" />
              </div>
              <p className="sw-why__panel-label">{l.home.whyPanelLabel}</p>

              <dl className="sw-why__panel-list">
                {l.home.whyPanelItems.map((item) => (
                  <div className="sw-why__panel-row" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="sw-why__panel-foot">{l.home.whyPanelFoot}</p>
            </aside>
          </div>
        </div>
      </section>

      {/* ====================================================================
          YOUR JOURNEY — asymmetric editorial grid, then the four steps
          ==================================================================== */}
      <section className="pk-journey" aria-labelledby="process-heading">
        <div className="pk-container">
          <div className="pk-journey__intro">
            <div className="pk-journey__copy">
              <h2 className="pk-journey__title" id="process-heading">
                <SwissAccentTitle text={l.home.processTitle} />
              </h2>
              <span className="pk-journey__tag">{l.home.processTag}</span>
              <p className="pk-journey__desc">{copy.courses.methodBody}</p>
              <Link to="/contact" className="sw-btn--primary pk-journey__cta">
                <span>{l.cta.booking}</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="pk-journey__media">
              <img src={heroImages.students} alt={copy.common.studentsAlt} loading="lazy" />
            </div>
          </div>

          <div className="pk-journey__list-head">
            <h3 className="pk-journey__list-title">{l.home.processListTitle}</h3>
          </div>

          <ol className="pk-journey__rows">
            {[...copy.courses.methods, { title: l.home.processStep4Title, body: l.home.processStep4Body }].map(
              (step, index) => (
                <li
                  className={
                    index % 2 === 1
                      ? 'pk-journey__row pk-journey__row--reverse'
                      : 'pk-journey__row'
                  }
                  key={step.title}
                >
                  <div className="pk-journey__row-copy">
                    <span className="pk-journey__row-num" dir="ltr" aria-hidden="true">
                      ({String(index + 1).padStart(2, '0')})
                    </span>
                    <span className="visually-hidden">
                      {l.home.processStepLabel} {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="pk-journey__row-title">{step.title}</h3>
                    <p className="pk-journey__row-desc">{step.body}</p>
                  </div>

                  <div className="pk-journey__row-media">
                    <img src={PROCESS_IMAGES[index]} alt="" loading="lazy" />
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </section>

      {/* ====================================================================
          LEARNER WORDS — published records only, honest empty state otherwise
          ==================================================================== */}
      <section className="pk-testimonials" aria-labelledby="testimonials-heading">
        <div className="pk-container">
          <div className="pk-section-header pk-section-header--center">
            <h2 className="pk-section-title" id="testimonials-heading">
              {testimonials.length > 0 ? copy.testimonials.title : l.home.testimonialsTitle}
            </h2>
            {testimonials.length > 0 && <p className="pk-testimonials__sub">{copy.testimonials.body}</p>}
            {isPreview && <p className="pk-testimonials__preview">{l.home.testimonialsPreview}</p>}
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
                {isRtl ? <ChevronRight size={20} aria-hidden="true" /> : <ChevronLeft size={20} aria-hidden="true" />}
              </button>

              <div className="sw-fan-stage" role="list" aria-label={l.home.testimonialsAria}>
                {testimonials.map((item, index) => {
                  const total = testimonials.length
                  // Shortest circular distance keeps the deck wrapping both ways.
                  let diff = index - activeTestimonial
                  if (diff > total / 2) diff -= total
                  if (diff < -total / 2) diff += total

                  const isActive = diff === 0
                  const isHidden = Math.abs(diff) > 3
                  // Hand of cards: neighbours step sideways with a little more
                  // tilt and overlap than the flat Hims fan, so seven cards
                  // read as one layered deck around the active peach card.
                  const angle = diff * 5.5 * (isRtl ? -1 : 1)
                  const x = diff * 118 * (isRtl ? -1 : 1)
                  const y = Math.abs(diff) * 6
                  const scale = isActive ? 1 : Math.max(0.82, 1 - Math.abs(diff) * 0.06)
                  const zIndex = 10 - Math.abs(diff)
                  const opacity = isHidden ? 0 : isActive ? 1 : Math.abs(diff) === 1 ? 0.78 : Math.abs(diff) === 2 ? 0.48 : 0.26

                  return (
                    <div
                      key={item.id}
                      role="listitem"
                      className={isActive ? 'pk-fan-card pk-fan-card--active' : 'pk-fan-card'}
                      style={{
                        transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`,
                        zIndex,
                        opacity,
                        pointerEvents: isHidden ? 'none' : 'auto',
                        background: isActive ? 'var(--sw-deck-active)' : DECK_TINTS[index % DECK_TINTS.length],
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
                {isRtl ? <ChevronLeft size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
              </button>
            </div>
          ) : (
            <div className="sw-empty-state">
              <p className="sw-empty-body">{copy.testimonials.honestBody}</p>
              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="sw-btn--primary"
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
          VISIT — real address, phone, hours notice and WhatsApp
          ==================================================================== */}
      <section className="sw-visit" aria-labelledby="visit-heading">
        <div className="sw-container">
          <div className="sw-visit__layout">
            <div className="sw-visit__intro">
              <span className="sw-section-header__tag">{l.about.locationTag}</span>
              <h2 className="sw-visit__title" id="visit-heading">{copy.about.locationTitle}</h2>
              <p className="sw-visit__body">{copy.about.locationBody}</p>
              <div className="sw-visit__actions">
                <Link to="/contact" className="sw-btn--primary" id="visit-cta-contact">
                  <span>{l.about.visitCta}</span>
                  {isRtl ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </Link>
                <a
                  href={general.mapsQuery}
                  target="_blank"
                  rel="noreferrer"
                  className="sw-btn--ghost"
                  id="visit-cta-map"
                >
                  <span>{l.about.mapCta}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="sw-visit__card">
              <div className="sw-visit__card-head">
                <span className="sw-visit__card-icon"><MapPin size={20} aria-hidden="true" /></span>
                <div>
                  <span className="sw-visit__eyebrow">{l.footer.campusTitle}</span>
                  <p className="sw-visit__address">{address}</p>
                </div>
              </div>

              <div className="sw-visit__row">
                <Phone size={17} aria-hidden="true" />
                <div>
                  <span className="sw-visit__row-label">{contact.phoneTitle}</span>
                  <p className="sw-visit__row-value">
                    <a href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a>
                  </p>
                </div>
              </div>

              <div className="sw-visit__row">
                <Clock3 size={17} aria-hidden="true" />
                <div>
                  <span className="sw-visit__row-label">{contact.hoursTitle}</span>
                  <p className="sw-visit__row-value">{contact.hoursBody}</p>
                </div>
              </div>

              <div className="sw-visit__row">
                <MessageCircle size={17} aria-hidden="true" />
                <div>
                  <span className="sw-visit__row-label">WhatsApp</span>
                  <p className="sw-visit__row-value">
                    <a href={whatsapp} target="_blank" rel="noreferrer">{l.contact.whatsappCta}</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          FAQ — the school's own questions and answers
          ==================================================================== */}
      <section className="pk-faq" aria-labelledby="faq-heading">
        <div className="pk-container">
          <div className="pk-faq__header">
            <h2 className="pk-faq__title" id="faq-heading">
              {l.home.faqTitle}
            </h2>
          </div>
          <SwissAccordion
            size="lg"
            defaultOpen={-1}
            items={copy.courses.faq.map((item) => ({ title: item.q, content: item.a }))}
          />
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
