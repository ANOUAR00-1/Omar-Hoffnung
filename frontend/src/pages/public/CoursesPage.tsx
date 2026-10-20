import { useMemo, useRef } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from 'lucide-react'
import { SwissAccordion } from '../../components/ui/SwissAccordion'
import { TextEffect } from '@/components/core/text-effect'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

export function CoursesPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.courses, rootRef)
  const locale = usePublicLocale()
  const { l, c: contentCopy } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const c = contentCopy.courses
  const general = useSiteSettings((state) => state.general)
  const whatsapp = whatsappHref(general.phoneHref)

  // Levels come from the admin panel when published; the trilingual courses
  // copy is the fallback so the page is complete with an empty CMS.
  const allCourses = useAdminContent((state) => state.records.courses)
  const levels = useMemo(() => {
    const published = allCourses.filter((record) => record.status === 'published')
    if (published.length === 0) {
      return c.levels.map((level) => ({
        id: level.code,
        label: level.code,
        title: level.name,
        body: level.body,
        summary: level.focus,
      }))
    }
    return published.map((record) => {
      const text = getLocalizedAdminText(record, locale)
      return { id: record.id, label: text.label, title: text.title, body: text.body, summary: text.summary }
    })
  }, [allCourses, locale, c.levels])

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="courses-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.courses.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="courses-hero-title"
              className="sw-page-hero__title"
            >
              {c.title}
            </TextEffect>

            <p className="sw-page-hero__lead">{c.body}</p>

            <div className="sw-page-hero__actions">
              <Link to="/contact" className="sw-btn--primary">
                <span>{l.courses.heroPrimary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/stories" className="sw-btn--ghost">
                <span>{l.courses.heroSecondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.courses.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    levels: (
      <section className="sw-section" aria-labelledby="curriculum-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.courses.levelsTag}</span>
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="curriculum-title"
              className="sw-section-header__title"
            >
              {c.levelTitle}
            </TextEffect>
            <p className="sw-section-header__desc">{c.levelBody}</p>
          </div>

          <div className="sw-course-grid">
            {levels.map((level) => (
              <article key={level.id} className="sw-course-card">
                <div>
                  <div className="sw-course-card__badge-row">
                    <span className="sw-course-card__code">{level.label}</span>
                  </div>

                  <h3 className="sw-course-card__title">{level.title}</h3>
                  <p className="sw-course-card__desc">{level.body}</p>

                  {level.summary && (
                    <ul className="sw-course-card__features" role="list">
                      <li className="sw-course-card__feature-item">
                        <Check size={16} aria-hidden="true" />
                        <span>{level.summary}</span>
                      </li>
                    </ul>
                  )}
                </div>

                <Link to="/contact" className="sw-btn--ghost">
                  <span>{l.courses.levelCta}</span>
                  <ArrowUpRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    ),
    method: (
      <section className="sw-process" aria-labelledby="method-heading">
        <div className="sw-container">
          <div className="sw-process__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="method-heading"
              className="sw-process__title"
            >
              {l.courses.methodTitle}
            </TextEffect>
            <p className="sw-process__desc">{c.methodBody}</p>
          </div>

          <ol className="sw-process__steps">
            {c.methods.map((method, i) => (
              <li key={method.title} className="sw-process__step">
                <span className="sw-process__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div className="sw-process__step-body">
                  <h3 className="sw-process__step-title">{method.title}</h3>
                  <p className="sw-process__step-desc">{method.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    ),
    faq: (
      <section className="sw-faq" aria-labelledby="faq-title">
        <div className="sw-container sw-container--narrow">
          <div className="sw-faq__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="faq-title"
              className="sw-faq__title"
            >
              {l.courses.faqTitle}
            </TextEffect>
          </div>

          <SwissAccordion size="lg" defaultOpen={-1} items={c.faq.map((item) => ({ title: item.q, content: item.a }))} />
        </div>
      </section>
    ),
    cta: (
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.courses.finalTag}</span>
          </div>

          <TextEffect per="word" as="h2" preset="slide" className="sw-cta__title">
            {l.courses.finalTitle}
          </TextEffect>

          <p className="sw-cta__desc">{c.body}</p>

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
      <PageSections pageId="courses" sections={sectionNodes} />
    </div>
  )
}
