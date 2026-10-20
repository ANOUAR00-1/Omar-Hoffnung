import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { ArrowRight, ArrowUpRight, Award, MapPin, Phone, HeartHandshake, Compass, BookOpenCheck } from 'lucide-react'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { useSiteSettings } from '../../store/siteSettings'
import { TextEffect } from '@/components/core/text-effect'

export function AboutPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.about, rootRef)
  const locale = usePublicLocale()
  const { l, c } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const about = c.about
  const general = useSiteSettings((state) => state.general)
  const address = general.address[locale] || general.address.fr

  const valueIcons = [<HeartHandshake size={28} key="h" />, <BookOpenCheck size={28} key="b" />, <Compass size={28} key="c" />]

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="about-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.about.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="about-hero-title"
              className="sw-page-hero__title"
            >
              {about.title}
            </TextEffect>

            <p className="sw-page-hero__lead">{about.body}</p>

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
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.about.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    story: (
      <section className="sw-section" aria-labelledby="story-title">
        <div className="sw-container">
          <div className="sw-split">
            <div>
              <span className="sw-section-header__tag">{l.about.storyTag}</span>
              <TextEffect
                per="word"
                as="h2"
                preset="slide"
                id="story-title"
                className="sw-section-header__title"
              >
                {about.storyTitle}
              </TextEffect>
              <p className="sw-story-body">{about.storyBody}</p>
              <p className="sw-story-body">{c.home.aboutBody}</p>
            </div>

            <div className="sw-media-card">
              <img src={img('img.about.story')} alt={c.common.groupAlt} width={1200} height={1799} />
            </div>
          </div>
        </div>
      </section>
    ),
    values: (
      <section className="sw-section" aria-labelledby="values-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.about.valuesTag}</span>
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="values-title"
              className="sw-section-header__title"
            >
              {about.valuesTitle}
            </TextEffect>
          </div>

          <div className="sw-values-grid">
            {about.values.map((val, idx) => (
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
    ),
    campus: (
      <section className="sw-section" aria-labelledby="campus-title">
        <div className="sw-container">
          <div className="sw-campus-card">
            <div className="sw-campus-grid">
              <div>
                <span className="sw-section-header__tag">{l.about.locationTag}</span>
                <TextEffect
                  per="word"
                  as="h2"
                  preset="slide"
                  id="campus-title"
                  className="sw-section-header__title sw-campus-title"
                >
                  {about.locationTitle}
                </TextEffect>
                <p className="sw-campus-body">{about.locationBody}</p>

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
    ),
    cta: (
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.about.finalTag}</span>
          </div>

          <TextEffect per="word" as="h2" preset="slide" className="sw-cta__title">
            {l.about.finalTitle}
          </TextEffect>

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
    ),
  }

  return (
    <div className="sw-landing" ref={rootRef}>
      <PageSections pageId="about" sections={sectionNodes} />
    </div>
  )
}
