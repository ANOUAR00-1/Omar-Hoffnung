import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, CheckCircle2, Instagram, MessageCircle } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

const goalImages = [classroomImages.lesson, classroomImages.group, classroomImages.students]

export function StoriesPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.stories
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const allStories = useAdminContent((state) => state.records.stories)
  const whatsapp = whatsappHref(general.phoneHref)

  // Shared journeys come from the admin panel; until the school publishes real
  // ones, the page describes the goals German can serve — no invented alumni.
  const stories = useMemo(
    () =>
      allStories
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, image: record.imageUrl || classroomImages.students, ...getLocalizedAdminText(record, locale) })),
    [allStories, locale],
  )

  return (
    <div className="sw-landing">
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="stories-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.stories.heroKicker}</span>
          </div>

          <h1 id="stories-hero-title" className="sw-page-hero__title">
            {c.title}
          </h1>

          <p className="sw-page-hero__lead">{c.body}</p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/courses" className="sw-btn--primary">
              <span>{l.stories.heroPrimary}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="sw-btn--ghost">
              <span>{l.stories.heroSecondary}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.group} alt={copy.common.groupAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          SHARED JOURNEYS — published stories, else what German can serve
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="stories-grid-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.stories.listTag}</span>
            <h2 id="stories-grid-title" className="sw-section-header__title">
              {stories.length > 0 ? l.stories.listTitle : c.goalsTitle}
            </h2>
          </div>

          <div className="sw-stories-grid">
            {stories.length > 0
              ? stories.map((story) => (
                  <article key={story.id} className="sw-story-card">
                    <div className="sw-story-card__img-wrap">
                      <img src={story.image} alt={story.title} loading="lazy" />
                      <span className="sw-story-card__destination">{story.label}</span>
                    </div>

                    <div className="sw-story-card__body">
                      <div>
                        <h3 className="sw-story-card__name">{story.title}</h3>
                        {story.body && (
                          <p className="sw-story-card__role">
                            <CheckCircle2 size={14} style={{ display: 'inline', marginInlineEnd: '6px', color: 'var(--sw-ink)' }} aria-hidden="true" />
                            {story.body}
                          </p>
                        )}
                        <p className="sw-story-card__quote">{story.summary}</p>
                      </div>

                      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--sw-border)' }}>
                        <Link to="/contact" className="sw-btn--ghost" style={{ width: '100%', justifyContent: 'center' }}>
                          <span>{l.stories.heroSecondary}</span>
                          <ArrowUpRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))
              : c.goals.map((goal, index) => (
                  <article key={goal.title} className="sw-story-card">
                    <div className="sw-story-card__img-wrap">
                      <img src={goalImages[index] ?? classroomImages.lesson} alt="" loading="lazy" />
                    </div>

                    <div className="sw-story-card__body">
                      <div>
                        <h3 className="sw-story-card__name">{goal.title}</h3>
                        <p className="sw-story-card__quote">{goal.body}</p>
                      </div>

                      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--sw-border)' }}>
                        <Link to="/courses" className="sw-btn--ghost" style={{ width: '100%', justifyContent: 'center' }}>
                          <span>{l.stories.heroPrimary}</span>
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          INSTAGRAM — the school's own channel
          ==================================================================== */}
      <section className="sw-section" style={{ background: 'var(--sw-card-bg)' }} aria-labelledby="community-title">
        <div className="sw-container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '56px', alignItems: 'center' }}>
            <div>
              <span className="sw-section-header__tag">{l.stories.socialTag}</span>
              <h2 id="community-title" className="sw-section-header__title">
                {c.socialTitle}
              </h2>
              <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '16px', lineHeight: 1.7, color: 'var(--sw-ink-mid)', marginBottom: '32px' }}>
                {c.socialBody}
              </p>

              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="sw-btn--primary"
                style={{ display: 'inline-flex' }}
              >
                <Instagram size={16} aria-hidden="true" />
                <span>{l.stories.socialCta}</span>
              </a>
            </div>

            <div className="sw-page-hero__frame" style={{ margin: 0 }}>
              <img src={classroomImages.students} alt={copy.common.studentsAlt} loading="lazy" />
            </div>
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
            <span>{l.stories.finalTag}</span>
          </div>

          <h2 className="sw-cta__title">{l.stories.finalTitle}</h2>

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
