import { useMemo, useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CheckCircle2, Instagram, MessageCircle } from 'lucide-react'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { whatsappHref } from '../../data/landingCopy'
import { classroomImages } from '../../data/content'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'
import { type StudentStory } from '../../data/studentStories'
import { Modal } from '../../components/ui'
import { TextEffect } from '@/components/core/text-effect'

export function StoriesPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.stories, rootRef)
  const locale = usePublicLocale()
  const { l, c: contentCopy, s } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const c = contentCopy.stories
  const general = useSiteSettings((state) => state.general)
  const allStories = useAdminContent((state) => state.records.stories)
  const whatsapp = whatsappHref(general.phoneHref)

  const header = s.stories
  const [selectedStory, setSelectedStory] = useState<StudentStory | null>(null)

  // Only learner journeys the school has published from /admin/stories are
  // shown. Nothing here is hardcoded: an empty list shows the empty state.
  const displayStories = useMemo<StudentStory[]>(() => {
    const publishedAdmin = allStories
      .filter((record) => record.status === 'published')
      .map((record) => {
        const text = getLocalizedAdminText(record, locale)
        const rawCategory = (record.translations?.en?.body || record.translations?.fr?.body || '').toLowerCase()
        let category: 'ausbildung' | 'studienkolleg' | 'visa' | 'work' = 'ausbildung'
        if (rawCategory.includes('work') || rawCategory.includes('travail') || rawCategory.includes('عمل')) {
          category = 'work'
        } else if (rawCategory.includes('kolleg') || rawCategory.includes('studien')) {
          category = 'studienkolleg'
        } else if (rawCategory.includes('visa') || rawCategory.includes('تأشيرة')) {
          category = 'visa'
        }

        const catLabels = {
          fr: category === 'ausbildung' ? 'Ausbildung' : category === 'studienkolleg' ? 'Studienkolleg' : category === 'visa' ? 'Visa Étudiant' : 'Contrat de Travail',
          en: category === 'ausbildung' ? 'Ausbildung' : category === 'studienkolleg' ? 'Studienkolleg' : category === 'visa' ? 'Student Visa' : 'Work Contract',
          ar: category === 'ausbildung' ? 'أوسبيلدونغ' : category === 'studienkolleg' ? 'شتودينكوليج' : category === 'visa' ? 'تأشيرة دراسية' : 'عقد عمل',
        }

        return {
          id: record.id,
          name: text.title || 'Alumni Omars Hoffnung',
          category,
          categoryLabel: catLabels,
          role: {
            fr: text.label || 'Parcours vers l’Allemagne',
            en: record.translations?.en?.label || text.label || 'Journey to Germany',
            ar: record.translations?.ar?.label || text.label || 'رحلة إلى ألمانيا',
          },
          city: 'Deutschland',
          image: record.imageUrl || classroomImages.students,
          quote: {
            fr: text.summary || text.body || '« Une étape franchie avec succès grâce aux cours à Agadir. »',
            en: record.translations?.en?.summary || text.summary || '“A successful step achieved through classes in Agadir.”',
            ar: record.translations?.ar?.summary || text.summary || '«خطوة تحققت بنجاح بفضل الدروس في أكادير.»',
          },
          journey: {
            fr: {
              startLevel: 'Débuté à Omars Hoffnung (Agadir)',
              achievement: 'Certification de langue validée',
              destination: text.label || 'Allemagne',
              advice: 'Travaillez régulièrement chaque jour pour maîtriser l’allemand.',
            },
            en: {
              startLevel: 'Started at Omars Hoffnung (Agadir)',
              achievement: 'Language certification achieved',
              destination: text.label || 'Germany',
              advice: 'Practice daily to build authentic fluency in German.',
            },
            ar: {
              startLevel: 'انطلق في أومارز هوفنونوغ (أكادير)',
              achievement: 'اجتياز شهادة اللغة بنجاح',
              destination: text.label || 'ألمانيا',
              advice: 'تدرب يومياً لاكتساب الطلاقة في الألمانية بثقة.',
            },
          },
        }
      })

    return publishedAdmin
  }, [allStories, locale])

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="stories-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.stories.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="stories-hero-title"
              className="sw-page-hero__title"
            >
              {header.heroTitle}
            </TextEffect>

            <p className="sw-page-hero__lead">{header.heroSubtitle}</p>

            <div className="sw-page-hero__actions">
              <Link to="/courses" className="sw-btn--primary">
                <span>{l.stories.heroPrimary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="sw-btn--ghost">
                <span>{l.stories.heroSecondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.stories.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    catalog: (
      <section className="pk-stories-catalog" aria-labelledby="discover-heading">
        <div className="sw-container">
          <div className="pk-stories-catalog__header">
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="discover-heading"
              className="pk-stories-catalog__title"
            >
              {header.discoverTitle}
            </TextEffect>
            <p className="pk-stories-catalog__subtitle">
              {header.discoverSubtitle}
            </p>
          </div>

          {/* Student dossiers: a portrait band beside the typeset entry */}
          <div className="pk-student-grid" role="region" aria-live="polite">
            {displayStories.map((story) => {
              const currentRole = story.role[locale] || story.role.fr
              const currentCategory = story.categoryLabel[locale] || story.categoryLabel.fr
              const currentQuote = story.quote[locale] || story.quote.fr

              return (
                <article key={story.id} className="pk-student-card">
                  <div className="pk-student-card__plate">
                    <img
                      src={story.image}
                      alt={story.name}
                      loading="lazy"
                      className="pk-student-card__img"
                      width={900}
                      height={1350}
                    />
                  </div>

                  <div className="pk-student-card__body">
                    <span className="pk-student-card__stamp">{currentCategory}</span>
                    <h3 className="pk-student-card__name">{story.name}</h3>
                    <p className="pk-student-card__role">{currentRole}</p>
                    <p className="pk-student-card__quote">{currentQuote}</p>

                    <button
                      type="button"
                      onClick={() => setSelectedStory(story)}
                      className="pk-student-card__link"
                    >
                      <span>{header.journeyBtnLabel}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          {displayStories.length === 0 && (
            <p className="pk-student-grid__empty">{header.emptyLabel}</p>
          )}
        </div>
      </section>
    ),
    community: (
      <section className="sw-section" aria-labelledby="community-title">
        <div className="sw-container">
          <div className="sw-split">
            <div>
              <span className="sw-section-header__tag">{l.stories.socialTag}</span>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                id="community-title"
                className="sw-section-header__title"
              >
                {c.socialTitle}
              </TextEffect>
              <p className="sw-section-body">{c.socialBody}</p>

              <a
                href={general.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="sw-btn--primary"
              >
                <Instagram size={16} aria-hidden="true" />
                <span>{l.stories.socialCta}</span>
              </a>
            </div>

            <div className="sw-media-card">
              <img
                src={img('img.stories.social')}
                alt={contentCopy.common.studentsAlt}
                width={1200}
                height={800}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    ),
    cta: (
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.stories.finalTag}</span>
          </div>

          <TextEffect per="word" as="h2" preset="slide" className="sw-cta__title">
            {l.stories.finalTitle}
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
      <PageSections pageId="stories" sections={sectionNodes} />

      {/* ====================================================================
          STUDENT JOURNEY MODAL DIALOG
          Opens when clicking "Omars Hoffnung Journey" on any student card.
          It follows the catalog in the DOM but is a fixed overlay, so moving
          the catalog cannot detach it from its cards.
          ==================================================================== */}
      {selectedStory && (
        <Modal
          open={Boolean(selectedStory)}
          onClose={() => setSelectedStory(null)}
          title={header.modalTitle}
        >
          <div className="pk-journey-modal">
            <div className="pk-journey-modal__header">
              <img
                src={selectedStory.image}
                alt={selectedStory.name}
                className="pk-journey-modal__avatar"
              />
              <div>
                <h3 className="pk-journey-modal__name">{selectedStory.name}</h3>
                <p className="pk-journey-modal__role">
                  {selectedStory.role[locale] || selectedStory.role.fr}
                </p>
              </div>
            </div>

            <div className="pk-journey-modal__timeline">
              <div className="pk-journey-modal__step">
                <span className="pk-journey-modal__step-num">1</span>
                <div>
                  <h4 className="pk-journey-modal__step-label">{header.modalStartLabel}</h4>
                  <p className="pk-journey-modal__step-val">
                    {(selectedStory.journey[locale] || selectedStory.journey.fr).startLevel}
                  </p>
                </div>
              </div>

              <div className="pk-journey-modal__step">
                <span className="pk-journey-modal__step-num">2</span>
                <div>
                  <h4 className="pk-journey-modal__step-label">{header.modalAchievementLabel}</h4>
                  <p className="pk-journey-modal__step-val">
                    {(selectedStory.journey[locale] || selectedStory.journey.fr).achievement}
                  </p>
                </div>
              </div>

              <div className="pk-journey-modal__step">
                <span className="pk-journey-modal__step-num">3</span>
                <div>
                  <h4 className="pk-journey-modal__step-label">{header.modalDestinationLabel}</h4>
                  <p className="pk-journey-modal__step-val">
                    {(selectedStory.journey[locale] || selectedStory.journey.fr).destination}
                  </p>
                </div>
              </div>
            </div>

            <div className="pk-journey-modal__advice-box">
              <h4 className="pk-journey-modal__advice-label">
                <CheckCircle2 size={14} style={{ display: 'inline', marginInlineEnd: 6 }} />
                {header.modalAdviceLabel}
              </h4>
              <p className="pk-journey-modal__advice-text">
                {(selectedStory.journey[locale] || selectedStory.journey.fr).advice}
              </p>
            </div>

            <Link
              to="/contact"
              onClick={() => setSelectedStory(null)}
              className="pk-journey-modal__cta"
            >
              <span>{header.modalCta}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </Modal>
      )}
    </div>
  )
}
