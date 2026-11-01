import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, Award, MapPin, Phone, HeartHandshake, Compass, BookOpenCheck } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'

export function AboutPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.about, rootRef)
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.about
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const address = general.address[locale] || general.address.fr

  const valueIcons = [<HeartHandshake size={28} key="h" />, <BookOpenCheck size={28} key="b" />, <Compass size={28} key="c" />]

  return (
    <div className="sw-landing" ref={rootRef}>
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="about-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.about.heroKicker}</span>
          </div>

          <h1 id="about-hero-title" className="sw-page-hero__title">
            {c.title}
          </h1>

          <p className="sw-page-hero__lead">{c.body}</p>

          <div className="sw-page-hero__actions">
            <Link to="/courses" className="sw-btn--primary">
              <span>{l.about.heroPrimary}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="sw-btn--ghost">
              <span>{l.about.heroSecondary}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.students} alt={copy.common.studentsAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          STORY — the school's own words, no invented claims
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="story-title">
        <div className="sw-container">
          <div className="sw-split">
            <div>
              <span className="sw-section-header__tag">{l.about.storyTag}</span>
              <h2 id="story-title" className="sw-section-header__title">
                {c.storyTitle}
              </h2>
              <p className="sw-story-body">{c.storyBody}</p>
              <p className="sw-story-body">{copy.home.aboutBody}</p>
            </div>

            <div className="sw-media-card">
              <img src={classroomImages.group} alt={copy.common.groupAlt} />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          VALUES
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="values-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.about.valuesTag}</span>
            <h2 id="values-title" className="sw-section-header__title">
              {c.valuesTitle}
            </h2>
          </div>

          <div className="sw-values-grid">
            {c.values.map((val, idx) => (
              <div key={val.title} className="sw-value-card">
                <div>
                  <div className="sw-value-icon">
                    {valueIcons[idx] || <Award size={26} />}
                  </div>
                  <h3 className="sw-value-title">{val.title}</h3>
                  <p className="sw-value-body">{val.body}</p>
                </div>
                <span className="sw-value-index">0{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          CAMPUS — real address and phone from site settings
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="campus-title">
        <div className="sw-container">
          <div className="sw-campus-card">
            <div className="sw-campus-grid">
              <div>
                <span className="sw-section-header__tag">{l.about.locationTag}</span>
                <h2 id="campus-title" className="sw-section-header__title sw-campus-title">
                  {c.locationTitle}
                </h2>
                <p className="sw-campus-body">{c.locationBody}</p>

                <div className="sw-campus-details">
                  <div className="sw-campus-detail">
                    <MapPin size={18} aria-hidden="true" />
                    <span>{address}</span>
                  </div>
                  <div className="sw-campus-detail">
                    <Phone size={18} aria-hidden="true" />
                    <a href={general.phoneHref} dir="ltr">{general.phoneDisplay}</a>
                  </div>
                </div>
              </div>

              <div className="sw-campus-actions">
                <Link to="/contact" className="sw-btn--primary">
                  <span>{l.about.visitCta}</span>
                  <ArrowRight size={16} />
                </Link>
                <a href={general.mapsQuery} target="_blank" rel="noreferrer" className="sw-btn--ghost">
                  <span>{l.about.mapCta}</span>
                  <ArrowUpRight size={16} />
                </a>
              </div>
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
            <span>{l.about.finalTag}</span>
          </div>

          <h2 className="sw-cta__title">{l.about.finalTitle}</h2>

          <div className="sw-cta__actions">
            <Link to="/courses" className="sw-btn--primary">
              <span>{l.cta.courses}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="sw-btn--ghost">
              <span>{l.cta.booking}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
