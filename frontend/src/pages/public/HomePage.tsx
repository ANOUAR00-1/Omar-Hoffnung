import { useState, useMemo, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { mountScrollWorld } from '../../lib/scrollWorld'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Star,
  X,
} from 'lucide-react'
import { SwissAccordion } from '../../components/ui/SwissAccordion'
import { ScribbleCircle } from '@/components/ui/scribble'
import { TextEffect } from '@/components/core/text-effect'
import { AnimatedNumber } from '@/components/core/animated-number'
import { type Locale } from '../../data/content'
import { seedDemoRecords } from '../../data/demoRecords'
import { whatsappHref } from '../../data/landingCopy'
import { playableVideos, type VideoTestimonial } from '../../data/videoTestimonials'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'
import { useHeroSlides, useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { youtubeVideoId } from '../../lib/youtube'
import { PageSection, PageSections } from '../../components/layout/PageSections'

const DIFFERENCE_ICONS = [MapPin, HeartHandshake, BookOpenCheck, MessageCircle]

/**
 * Pastel tints matching the design reference for the card fan:
 * Soft sky blue (#a5d2f6), warm peachy terracotta (#f6c49e),
 * soft sage/mint (#cae5d7), pale yellow/sand (#f5eedb),
 * gentle blush peach (#fadad1), and soft glacier mist (#ddeaf6).
 */
const DECK_TINTS = [
  '#a5d2f6', // soft sky blue (like Omar S. card in reference)
  '#f6c49e', // warm peachy terracotta (like Karim T. card in reference)
  '#cae5d7', // soft mint / sage (like Nadia B. card in reference)
  '#fadad1', // gentle blush peach / rose
  '#f5eedb', // warm sand / pale parchment
  '#ddeaf6', // pale glacier blue
  '#e5dfed', // soft lavender mist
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

/**
 * The fan has to fit the stage it sits in. On a narrow screen the outer cards
 * would be pushed past the viewport, so the deck closes in rather than
 * overflowing.
 */
function useNarrowDeck(): boolean {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches,
  )
  useEffect(() => {
    const query = window.matchMedia('(max-width: 720px)')
    const onChange = () => setNarrow(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return narrow
}

gsap.registerPlugin(useGSAP, ScrollTrigger)

type MetricItem = { value: string; suffix: string; label: string }

function MetricCard({
  item,
  index,
}: {
  item: MetricItem
  index: number
}) {
  const parsed = parseFloat(item.value.trim())
  const isNumeric = !isNaN(parsed) && isFinite(parsed)
  const isFloat = item.value.includes('.')
  const decimals = isFloat ? item.value.split('.')[1].length : 0

  const formatNumber = useCallback(
    (val: number) => {
      if (isFloat) return val.toFixed(decimals)
      return Math.round(val).toLocaleString()
    },
    [isFloat, decimals],
  )

  const targetValue = isNumeric ? parsed : 0

  return (
    <div className="sw-metric is-counting">
      <span className="sw-metric__figure">
        {isNumeric ? (
          <span className="sw-metric__value">
            <AnimatedNumber
              value={targetValue}
              duration={1.8}
              delay={index * 0.1}
              scrollStart="top 88%"
              format={formatNumber}
            />
          </span>
        ) : (
          <span className="sw-metric__value">{item.value}</span>
        )}
        {item.suffix && <span className="sw-metric__suffix">{item.suffix}</span>}
      </span>
      <span className="sw-metric__rule" aria-hidden="true" />
      <span className="sw-metric__label">{item.label}</span>
    </div>
  )
}

/**
 * The numbers band under the hero.
 * Powered by GSAP ScrollTrigger count-up and synchronized reveals.
 */
function MetricsBand({
  aria,
  items,
  reducedMotion,
}: {
  aria: string
  items: MetricItem[]
  reducedMotion: boolean
  locale: Locale
}) {
  const rootRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const cards = root.querySelectorAll<HTMLElement>('.sw-metric')

    if (reducedMotion) {
      cards.forEach((card) => {
        card.classList.remove('is-counting')
        card.classList.add('is-done')
      })
      return
    }

    cards.forEach((card) => {
      card.classList.remove('is-done')
      card.classList.add('is-counting')
    })

    const st = ScrollTrigger.create({
      trigger: root,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        cards.forEach((card, i) => {
          gsap.delayedCall(i * 0.1, () => {
            card.classList.add('is-done')
          })
        })
      },
    })

    return () => {
      st.kill()
    }
  }, [reducedMotion])

  return (
    <section className="sw-metrics" aria-label={aria} ref={rootRef}>
      <div className="sw-container">
        <div className="sw-metrics__grid">
          {items.map((item, index) => (
            <MetricCard
              key={index}
              item={item}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  // `l`, `copy` and `contact` carry the console's overrides over the authored
  // modules; reading an untouched path returns the text still in source.
  const { l, c: copy, p, k, v } = useLandingCopy(locale)
  const contact = p.contact
  const image = useLandingImages(locale)
  // Arabic mirrors the deck: the fan and its arrow glyphs flip with the page.
  const isRtl = locale === 'ar'
  const general = useSiteSettings((state) => state.general)
  const address = general.address[locale] || general.address.fr
  const testimonialRecords = useAdminContent((state) => state.records.testimonials)

  const reducedMotion = usePrefersReducedMotion()
  const narrowDeck = useNarrowDeck()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  // Every hero slide is editable from the console; the resolver falls back to
  // the authored trilingual copy for the fields nobody touched.
  const slides = useHeroSlides(locale)

  // Auto-advance stops for reduced motion and as soon as the visitor takes over.
  useEffect(() => {
    if (reducedMotion || !autoPlay) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [reducedMotion, autoPlay, slides.length])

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

  // Interactive course details by level & group schedules
  const [selectedLevel, setSelectedLevel] = useState<'A1' | 'A2' | 'B1' | 'B2'>('A1')
  const [expandedCohort, setExpandedCohort] = useState<string | null>('slot-morning')
  const courseInfo = k.courseInfo
  const groupSchedules = k.schedules
  const currentLevelData = courseInfo.levels[selectedLevel]

  // Video testimonials modal state
  const [activeVideo, setActiveVideo] = useState<VideoTestimonial | null>(null)
  const activeVideoId = activeVideo ? youtubeVideoId(activeVideo.youtubeId) : ''
  const videoHeader = v.header
  const hasPlayableVideo = playableVideos(v.entries).length > 0

  useEffect(() => {
    if (!activeVideo) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeVideo])

  // The reference sets the band title in two tones; the last word carries the metal.
  const servicesTitleWords = l.home.servicesTitle.split(' ')
  const servicesTitleLead = servicesTitleWords.slice(0, -1).join(' ')
  const servicesTitleAccent = servicesTitleWords.at(-1) ?? ''

  // The landing beats mount once per direction; the shell owns Lenis, the
  // conductor and the footer payoff, so this only choreographs the route.
  const landingRef = useRef<HTMLDivElement>(null)
  const { contextSafe } = useGSAP(
    () => mountScrollWorld(landingRef.current, { isRtl }),
    { scope: landingRef, dependencies: [isRtl] }
  )

  const handleLevelChange = contextSafe((level: 'A1' | 'A2' | 'B1' | 'B2') => {
    if (level === selectedLevel) return
    if (reducedMotion) {
      setSelectedLevel(level)
      return
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
    tl.to('.pk-course-ledger', {
      opacity: 0,
      y: 6,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: () => {
        setSelectedLevel(level)
      },
    })
    tl.fromTo(
      '.pk-course-ledger',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
    )
    tl.fromTo(
      '.pk-ledger-module',
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.24, stagger: 0.04, ease: 'power2.out' },
      '-=0.18'
    )
  })

  return (
    <div className="sw-landing" ref={landingRef}>
      <PageSections pageId="home">
      {/* ====================================================================
          HERO — trilingual slides from heroSlides, admin-overridable
          ==================================================================== */}
      <PageSection id="hero">
      <section className="sw-hero" aria-labelledby="hero-heading">
        <div className="sw-container sw-hero__inner">
          <div className="sw-hero__copy" aria-live={autoPlay ? 'off' : 'polite'}>
            <div
              key={currentSlide}
              id="hero-panel"
              role="group"
              aria-label={currentSlideData.photoLabel}
              className="sw-hero__slide-content"
            >
              <p className="sw-hero__eyebrow">{copy.home.kicker}</p>
              <h1 id="hero-heading" className="sw-hero__didone-title">
                <span className="sw-didone-line-mask">
                  <span className="sw-didone-line sw-didone-line--1">{currentSlideData.titleLead}</span>
                </span>
                <span className="sw-didone-line-mask sw-didone-line-mask--overflow">
                  <span className="sw-didone-line sw-didone-line--italic">
                    <ScribbleCircle
                      word={currentSlideData.titleAccent}
                      variant="underline"
                      stroke="#FB7185"
                      strokeWidth={4}
                      triggerOnScroll={false}
                      delay={0.25}
                    />
                  </span>
                </span>
              </h1>

              <p className="sw-hero__desc">
                {currentSlideData.body.map((part, index) =>
                  part.highlight ? (
                    <ScribbleCircle
                      key={index}
                      word={part.text}
                      variant={currentSlide === 0 ? 'underline' : currentSlide === 1 ? 'box' : 'highlight'}
                      stroke={currentSlide === 0 ? '#FB7185' : currentSlide === 1 ? '#38BDF8' : '#A3E635'}
                      triggerOnScroll={false}
                      delay={0.65}
                    />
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
              <div className="sw-hero__nav-controls">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  className="sw-hero__side-btn sw-hero__side-btn--prev"
                  aria-label={l.home.prevSlide}
                  id="hero-btn-prev"
                >
                  {isRtl ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
                </button>
                <span className="sw-hero__slide-counter" aria-hidden="true">
                  0{currentSlide + 1} <span className="sw-hero__slide-sep">/</span> 0{slides.length}
                </span>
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
        </div>

        {/* The photograph is not a framed card: it bleeds to the trailing and
            bottom edges and dissolves into the page ground, so the copy sits on
            paper and the image reads as atmosphere rather than an object. */}
        <div className="sw-hero__photo" aria-hidden="true">
          {slides.map((slide, index) => (
            <img
              key={`${locale}-${index}`}
              src={slide.imageUrl}
              alt=""
              loading={index === 0 ? 'eager' : 'lazy'}
              className={index === currentSlide ? 'is-active' : ''}
            />
          ))}
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          METRICS — verifiable numbers, counted up once on entry. No invented
          enrollment or success figures; the console publishes approved ones.
          ==================================================================== */}
      <PageSection id="metrics">
      <MetricsBand aria={l.metrics.aria} items={l.metrics.items} reducedMotion={reducedMotion} locale={locale} />
      </PageSection>

      {/* ====================================================================
          FACTS — verifiable facts only (no invented figures), overlapping
          the hero fold like a set of record cards
          ==================================================================== */}
      <PageSection id="facts">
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
              <Star size={24} fill="#c99b24" color="#c99b24" aria-hidden="true" />
              <span className="pk-stat-card__val">{l.stats.languages}</span>
              <span className="pk-stat-card__lbl">{l.stats.languagesLabel}</span>
            </div>
          </div>
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          ABOUT — mission panel and the Omars Hoffnung difference
          ==================================================================== */}
      <PageSection id="about">
      <section className="sw-about-omars" aria-labelledby="about-heading">
        <div className="sw-container">
          <div className="sw-about-omars__header">
            <span className="sw-about-omars__bar" aria-hidden="true" />
            <div>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                id="about-heading"
                className="sw-about-omars__title"
              >
                {l.home.aboutSectionTitleLead}
                {!l.home.aboutSectionTitleLead.endsWith('’') && !l.home.aboutSectionTitleLead.endsWith("'")
                  ? ' '
                  : null}
                <span className="sw-about-omars__accent">{l.home.aboutSectionTitleAccent}</span>
              </TextEffect>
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
      </PageSection>

      {/* ====================================================================
          SHOWCASE — editorial image grid
          ==================================================================== */}
      <PageSection id="showcase">
      <section className="pk-showcase" aria-label={l.home.showcaseTitle}>
        <div className="pk-container">
          <div className="pk-showcase__header">
            <div>
              <span className="pk-eyebrow">{l.home.showcaseTag}</span>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                className="pk-showcase__title"
              >
                {l.home.showcaseTitle}
              </TextEffect>
            </div>
            <Link to="/stories" className="pk-showcase__link" id="showcase-view-all">
              {l.home.showcaseLink}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="pk-showcase__grid">
            <div className="pk-img-card pk-img-card--rect-lg" tabIndex={0} aria-label={l.home.showcaseImg1}>
              <img src={image('img.showcase.0')} alt={l.home.showcaseImg1Alt} loading="lazy" />
              <span className="pk-img-card__label">{l.home.showcaseImg1}</span>
            </div>

            <div className="pk-img-card pk-img-card--pill" tabIndex={0} aria-label={l.home.showcaseImg2Badge}>
              <img src={image('img.showcase.1')} alt={l.home.showcaseImg2Alt} loading="lazy" />
              <div className="pk-pill-badge" aria-hidden="true">{l.home.showcaseImg2Badge}</div>
            </div>

            <div className="pk-img-card pk-img-card--circle" tabIndex={0} aria-label={copy.common.studentsAlt}>
              <img src={image('img.showcase.2')} alt={l.home.showcaseImg3Alt} loading="lazy" />
            </div>

            <div className="pk-img-card pk-img-card--rect-wide" tabIndex={0} aria-label={l.home.showcaseImg4}>
              <img src={image('img.showcase.3')} alt={l.home.showcaseImg4Alt} loading="lazy" />
              <span className="pk-img-card__label">{l.home.showcaseImg4}</span>
            </div>
          </div>
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          PROGRAMS — what the school actually offers
          ==================================================================== */}
      <PageSection id="programs">
      <section className="pk-services" aria-labelledby="services-heading">
        <div className="pk-container">
          <div className="pk-services__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              className="pk-section-title"
              id="services-heading"
            >
              {servicesTitleLead} <span className="pk-services__accent">{servicesTitleAccent}</span>
            </TextEffect>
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
      </PageSection>

      {/* ====================================================================
          SECTION 1: COURSE INFO & PRICING BY LEVEL
          Elevated with /impeccable:
          - Confident headline speaking for itself without artificial eyebrow
          - Architectural level progression rail
          - Asymmetric master curriculum ledger (offer & pricing vs matrix)
          - Bronze-tinted secondary typography, zero washed-out grays
          ==================================================================== */}
      <PageSection id="course-prospectus">
      <section className="pk-course-info" aria-labelledby="course-info-heading">
        <div className="pk-container">
          <div className="pk-course-info__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="course-info-heading"
              className="pk-course-info__title"
            >
              {courseInfo.titleLead} <em>{courseInfo.titleAccent}</em>
            </TextEffect>
            <span className="pk-course-info__rule" aria-hidden="true" />
            <p className="pk-course-info__subtitle">{courseInfo.subtitle}</p>
          </div>

          {/* Architectural Level Progression Rail */}
          <div className="pk-course-info__rail-wrap">
            <nav className="pk-course-info__rail" aria-label="Niveaux du cadre européen">
              {(['A1', 'A2', 'B1', 'B2'] as const).map((lvl) => {
                const isActive = selectedLevel === lvl
                const levelObj = courseInfo.levels[lvl]
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleLevelChange(lvl)}
                    className={`pk-course-rail-item ${isActive ? 'is-active' : ''}`}
                  >
                    <span className="pk-course-rail-item__code">{lvl}</span>
                    <span className="pk-course-rail-item__badge">{levelObj.badge}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Course prospectus — head, ruled spec rows, price footer */}
          <div className="pk-course-ledger">
            <div className="pk-course-ledger__head">
              <div className="pk-course-ledger__head-main">
                <span className="pk-course-ledger__level-badge">
                  <span>{currentLevelData.code} · {currentLevelData.badge}</span>
                </span>
                <h3 className="pk-course-ledger__level-title">
                  {currentLevelData.title}
                </h3>
              </div>

              <p className="pk-course-ledger__outcome">
                {currentLevelData.outcome}
              </p>
            </div>

            <dl className="pk-course-ledger__rows">
              <div className="pk-ledger-row">
                <dt className="pk-ledger-row__label">{currentLevelData.cards.certification.label}</dt>
                <dd className="pk-ledger-row__value">
                  <span className="pk-ledger-row__main">{currentLevelData.cards.certification.value}</span>
                  <span className="pk-ledger-row__note">{currentLevelData.cards.certification.subtext}</span>
                </dd>
              </div>

              <div className="pk-ledger-row">
                <dt className="pk-ledger-row__label">{currentLevelData.cards.duration.label}</dt>
                <dd className="pk-ledger-row__value">
                  <span className="pk-ledger-row__main">{currentLevelData.cards.duration.value}</span>
                  <span className="pk-ledger-row__note">{currentLevelData.cards.duration.subtext}</span>
                </dd>
              </div>

              <div className="pk-ledger-row">
                <dt className="pk-ledger-row__label">{currentLevelData.cards.schedule.label}</dt>
                <dd className="pk-ledger-row__value">
                  <span className="pk-ledger-row__main">{currentLevelData.cards.schedule.value}</span>
                  <span className="pk-ledger-row__note">{currentLevelData.cards.schedule.subtext}</span>
                  <div className="pk-ledger-row__slots">
                    {['10:00 – 12:30', '13:00 – 15:30', '16:00 – 18:00', '19:00 – 21:30'].map((slot, i) => (
                      <span key={i} className="pk-ledger-slot-pill">{slot}</span>
                    ))}
                  </div>
                </dd>
              </div>

              <div className="pk-ledger-row pk-ledger-row--features">
                <dt className="pk-ledger-row__label">{courseInfo.featuresLabel}</dt>
                <dd className="pk-ledger-row__value pk-ledger-row__value--wide">
                  <ul className="pk-ledger-features-list">
                    {courseInfo.features.map((feat, idx) => (
                      <li key={idx} className="pk-ledger-feature-item">
                        <Check size={15} className="pk-ledger-feature-check" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            <div className="pk-course-ledger__foot">
              <div className="pk-course-ledger__price">
                <span className="pk-course-ledger__price-label">
                  {currentLevelData.cards.pricing.label}
                </span>
                <span className="pk-course-ledger__price-figure">
                  <span className="pk-course-ledger__price-amount">
                    {currentLevelData.cards.pricing.value.split(' / ')[0]}
                  </span>
                  <span className="pk-course-ledger__price-period">
                    {courseInfo.pricePeriod}
                  </span>
                </span>
                <span className="pk-course-ledger__price-note">
                  {currentLevelData.cards.pricing.subtext}
                </span>
              </div>

              <Link to={`/contact?level=${selectedLevel}`} className="pk-course-ledger__primary-cta">
                <span>{courseInfo.cta}</span>
                {isRtl ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
              </Link>
            </div>
          </div>
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          SECTION 2: GROUP SCHEDULES & COHORTS
          Editorial schedule board with interactive accordion cohorts
          ==================================================================== */}
      <PageSection id="group-schedules">
      <section className="pk-group-schedules" aria-labelledby="group-schedules-heading">
        <div className="pk-container">
          <div className="pk-group-schedules__header">
            <div className="pk-group-schedules__kicker">
              <span>{groupSchedules.kicker}</span>
            </div>
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="group-schedules-heading"
              className="pk-group-schedules__title"
            >
              {groupSchedules.titleLead} <em>{groupSchedules.titleAccent}</em>
            </TextEffect>
            <p className="pk-group-schedules__subtitle">{groupSchedules.subtitle}</p>
          </div>

          <div className="pk-group-schedules__list">
            {groupSchedules.cohorts.map((cohort) => {
              const isExpanded = expandedCohort === cohort.id
              return (
                <article
                  key={cohort.id}
                  className={`pk-cohort-card ${isExpanded ? 'is-expanded' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCohort(isExpanded ? null : cohort.id)}
                    className="pk-cohort-card__head"
                    aria-expanded={isExpanded}
                  >
                    <div className="pk-cohort-card__left">
                      <div className="pk-cohort-card__time-badge">
                        <span className="pk-cohort-card__status-dot" aria-hidden="true" />
                        <span>{cohort.time}</span>
                      </div>
                      <div className="pk-cohort-card__meta">
                        <h3 className="pk-cohort-card__title">{cohort.title}</h3>
                        <p className="pk-cohort-card__audience">{cohort.audience}</p>
                      </div>
                    </div>

                    <div className="pk-cohort-card__toggle" aria-hidden="true">
                      <Plus size={18} />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="pk-cohort-card__tray">
                      <div className="pk-cohort-card__specs-row">
                        <div className="pk-cohort-card__spec-pill">
                          <span className="pk-cohort-card__spec-label">
                            {groupSchedules.labels.rhythm}
                          </span>
                          <span className="pk-cohort-card__spec-value">{cohort.rhythm}</span>
                        </div>
                        <div className="pk-cohort-card__spec-pill">
                          <span className="pk-cohort-card__spec-label">
                            {groupSchedules.labels.duration}
                          </span>
                          <span className="pk-cohort-card__spec-value">{cohort.duration}</span>
                        </div>
                        <div className="pk-cohort-card__spec-pill">
                          <span className="pk-cohort-card__spec-label">
                            {groupSchedules.labels.capacity}
                          </span>
                          <span className="pk-cohort-card__spec-value">{cohort.capacity}</span>
                        </div>
                      </div>

                      <p className="pk-cohort-card__desc">{cohort.description}</p>

                      <div className="pk-cohort-card__bottom">
                        <div className="pk-cohort-card__days" aria-label={groupSchedules.labels.daysAria}>
                          {cohort.days.map((d, i) => (
                            <span key={i} className="pk-cohort-card__day-tag">
                              {d}
                            </span>
                          ))}
                        </div>

                        <Link
                          to={`/contact?slot=${encodeURIComponent(cohort.time)}`}
                          className="pk-cohort-card__action-btn"
                        >
                          <span>{cohort.cta}</span>
                          {isRtl ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                        </Link>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          <p className="pk-group-schedules__note">{groupSchedules.note}</p>
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          WHY OMARS HOFFNUNG — split editorial manifesto
          ==================================================================== */}
      <PageSection id="why">
      <section className="sw-why" aria-labelledby="why-heading">
        <div className="sw-container sw-why__inner">
          <div className="sw-why__header">
            <div className="sw-why__heading">
              <span className="sw-why__heading-bar" aria-hidden="true" />
              <div>
                <TextEffect
                  per="word"
                  as="h2"
                  preset="slide"
                  id="why-heading"
                  className="sw-why__title"
                >
                  {l.home.whyTitleLead}{' '}
                  <span className="sw-why__title-accent">{l.home.whyTitleAccent}</span>
                </TextEffect>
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
      </PageSection>

      {/* ====================================================================
          YOUR JOURNEY — asymmetric editorial grid, then the four steps
          ==================================================================== */}
      <PageSection id="journey">
      <section className="pk-journey" aria-labelledby="process-heading">
        <div className="pk-container">
          <div className="pk-journey__intro">
            <div className="pk-journey__copy">
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                className="pk-journey__title"
                id="process-heading"
              >
                {l.home.processTitle}
              </TextEffect>
              <span className="pk-journey__tag">{l.home.processTag}</span>
              <p className="pk-journey__desc">{copy.courses.methodBody}</p>
              <Link to="/contact" className="sw-btn--primary pk-journey__cta">
                <span>{l.cta.booking}</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="pk-journey__media">
              <img src={image('img.journey.main')} alt={copy.common.studentsAlt} loading="lazy" />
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
                    <img src={image(`img.journey.${index}`)} alt="" loading="lazy" />
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          LEARNER WORDS — published records only, honest empty state otherwise
          ==================================================================== */}
      <PageSection id="testimonials">
      <section className="pk-testimonials" aria-labelledby="testimonials-heading">
        <div className="pk-container pk-container--testimonials">
          <div className="pk-section-header pk-section-header--center">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              className="pk-section-title"
              id="testimonials-heading"
            >
              {testimonials.length > 0 ? copy.testimonials.title : l.home.testimonialsTitle}
            </TextEffect>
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
                  const ring = Math.abs(diff)
                  const isHidden = ring > (narrowDeck ? 2 : 3)
                  // Reference visual geometry: a wide, gentle spread across the full width of the screen.
                  // 7 cards visible, subtle 2.5deg tilt, and 125px reach between cards.
                  const reach = narrowDeck ? 24 : 125
                  const angle = diff * (narrowDeck ? 2.5 : 2.8) * (isRtl ? -1 : 1)
                  const x = diff * reach * (isRtl ? -1 : 1)
                  const y = ring * (narrowDeck ? 8 : 10)
                  const scale = isActive ? 1.05 : Math.max(0.92, 1 - ring * 0.03)
                  const zIndex = 20 - ring
                  const opacity = isHidden ? 0 : isActive ? 1 : ring === 1 ? 0.92 : ring === 2 ? 0.75 : 0.55

                  // Wrap quote in nice typographic quotation marks if not already quoted
                  const rawQuote = item.summary || item.body || ''
                  const displayQuote = rawQuote.startsWith('«') || rawQuote.startsWith('“') || rawQuote.startsWith('"')
                    ? rawQuote
                    : `“${rawQuote}”`

                  // Pick a distinctive tint for each card so the active card gets its own tint on rotation
                  const cardBg = DECK_TINTS[index % DECK_TINTS.length]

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
                        background: cardBg,
                      }}
                      onClick={() => setActiveTestimonial(index)}
                    >
                      <p className="pk-fan-card__quote">{displayQuote}</p>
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
      </PageSection>

      {/* ====================================================================
          VIDEO TESTIMONIALS — portrait plates on the graphite canvas:
          the metal play mark, the learner's name on the sheet.
          ==================================================================== */}
      <PageSection id="video-testimonials">
      {hasPlayableVideo && (
      <section className="pk-video-testimonials" aria-labelledby="home-video-testimonials-title">
        <div className="sw-container">
          <div className="pk-video-testimonials__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="home-video-testimonials-title"
              className="pk-video-testimonials__title"
            >
              {videoHeader.title}
            </TextEffect>
            <p className="pk-video-testimonials__subtitle">
              {videoHeader.subtitle}
            </p>
          </div>

          <div className="pk-video-testimonials__grid">
            {v.entries.map((item, index) => (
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
                    src={image(`img.video.${index}`)}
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
      )}
      </PageSection>

      {/* ====================================================================
          VISIT — real address, phone, hours notice and WhatsApp
          ==================================================================== */}
      <PageSection id="visit">
      <section className="sw-visit" aria-labelledby="visit-heading">
        <div className="sw-container">
          <div className="sw-visit__layout">
            <div className="sw-visit__intro">
              <span className="sw-section-header__tag">{l.about.locationTag}</span>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                className="sw-visit__title"
                id="visit-heading"
              >
                {copy.about.locationTitle}
              </TextEffect>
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
      </PageSection>

      {/* ====================================================================
          FAQ — the school's own questions and answers
          ==================================================================== */}
      <PageSection id="faq">
      <section className="pk-faq" aria-labelledby="faq-heading">
        <div className="pk-container">
          <div className="pk-faq__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              className="pk-faq__title"
              id="faq-heading"
            >
              {l.home.faqTitle}
            </TextEffect>
          </div>
          <SwissAccordion
            size="lg"
            defaultOpen={-1}
            items={copy.courses.faq.map((item) => ({ title: item.q, content: item.a }))}
          />
        </div>
      </section>
      </PageSection>

      {/* ====================================================================
          FINAL CTA — parchment-dark band, real contact routes
          ==================================================================== */}
      <PageSection id="cta">
      <section className="pk-cta" aria-labelledby="cta-heading">
        <div className="pk-container">
          <div className="pk-cta__inner">
            <div className="pk-cta__text">
              <span className="pk-eyebrow pk-eyebrow--dim">{l.cta.ready}</span>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                className="pk-cta__title"
                id="cta-heading"
              >
                {copy.home.ctaTitle}
              </TextEffect>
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
      </PageSection>
      </PageSections>

      {/* ====================================================================
          VIDEO MODAL DIALOG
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
