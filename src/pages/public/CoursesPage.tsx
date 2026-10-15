import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, MessageCircle } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

export function CoursesPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.courses
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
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

  return (
    <div className="sw-landing">
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="courses-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.courses.heroKicker}</span>
          </div>

          <h1 id="courses-hero-title" className="sw-page-hero__title">
            {c.title}
          </h1>

          <p className="sw-page-hero__lead">{c.body}</p>

          <div className="sw-page-hero__actions" style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/contact" className="sw-btn--primary">
              <span>{l.courses.heroPrimary}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/stories" className="sw-btn--ghost">
              <span>{l.courses.heroSecondary}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.lesson} alt={copy.common.classroomAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          LEVELS
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="curriculum-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.courses.levelsTag}</span>
            <h2 id="curriculum-title" className="sw-section-header__title">
              {c.levelTitle}
            </h2>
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

                <Link to="/contact" className="sw-btn--ghost" style={{ width: '100%', justifyContent: 'center' }}>
                  <span>{l.courses.levelCta}</span>
                  <ArrowUpRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          HOW THE PATHWAY WORKS
          ==================================================================== */}
      <section className="sw-process" aria-labelledby="method-heading">
        <div className="sw-container">
          <div className="sw-process__header">
            <div>
              <span className="sw-process__eyebrow">{l.courses.methodTag}</span>
              <h2 id="method-heading" className="sw-process__title">
                {l.courses.methodTitle}
              </h2>
            </div>
            <p className="sw-process__desc">{c.methodBody}</p>
          </div>

          <div className="sw-process__steps">
            {c.methods.map((method, i) => (
              <div key={method.title} className="sw-process__step">
                <span className="sw-process__step-num">0{i + 1}</span>
                <h3 className="sw-process__step-title">{method.title}</h3>
                <p className="sw-process__step-desc">{method.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FAQ
          ==================================================================== */}
      <section className="sw-faq" aria-labelledby="faq-title">
        <div className="sw-container sw-container--narrow">
          <div className="sw-faq__header">
            <span className="sw-section-header__tag">{l.courses.faqTag}</span>
            <h2 id="faq-title" className="sw-faq__title">
              {l.courses.faqTitle}
            </h2>
          </div>

          <div className="sw-faq__list" role="region" aria-label={l.courses.faqTitle}>
            {c.faq.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className={`sw-faq__item ${isOpen ? 'sw-faq__item--open' : ''}`}>
                  <button
                    type="button"
                    className="sw-faq__trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="sw-faq__plus" aria-hidden="true">
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="sw-faq__body">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          CTA BAND
          ==================================================================== */}
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.courses.finalTag}</span>
          </div>

          <h2 className="sw-cta__title">{l.courses.finalTitle}</h2>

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
    </div>
  )
}
