import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, Award, MapPin, Phone, HeartHandshake, Compass, BookOpenCheck } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'

export function AboutPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.about
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const address = general.address[locale] || general.address.fr

  const valueIcons = [<HeartHandshake size={28} key="h" />, <BookOpenCheck size={28} key="b" />, <Compass size={28} key="c" />]

  return (
    <div className="sw-landing">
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

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '56px', alignItems: 'center' }}>
            <div>
              <span className="sw-section-header__tag">{l.about.storyTag}</span>
              <h2 id="story-title" className="sw-section-header__title">
                {c.storyTitle}
              </h2>
              <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '16px', lineHeight: 1.75, color: 'var(--sw-ink-mid)', marginBottom: '24px' }}>
                {c.storyBody}
              </p>
              <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '16px', lineHeight: 1.75, color: 'var(--sw-ink-mid)', margin: 0 }}>
                {copy.home.aboutBody}
              </p>
            </div>

            <div style={{ border: '1px solid var(--sw-border)', overflow: 'hidden', borderRadius: '24px' }}>
              <img
                src={classroomImages.group}
                alt={copy.common.groupAlt}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          VALUES
          ==================================================================== */}
      <section className="sw-section" style={{ background: 'var(--sw-card-bg)' }} aria-labelledby="values-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.about.valuesTag}</span>
            <h2 id="values-title" className="sw-section-header__title">
              {c.valuesTitle}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
            {c.values.map((val, idx) => (
              <div
                key={val.title}
                style={{
                  padding: '40px 32px',
                  borderRadius: '24px',
                  border: '1px solid var(--sw-border)',
                  background: 'var(--sw-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ width: '52px', height: '52px', borderRadius: '18px', background: 'var(--sw-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sw-ink)', marginBottom: '24px' }}>
                    {valueIcons[idx] || <Award size={26} />}
                  </div>
                  <h3 style={{ fontFamily: 'var(--sw-font-display)', fontSize: '22px', fontWeight: 400, letterSpacing: '-0.015em', color: 'var(--sw-ink)', margin: '0 0 14px' }}>
                    {val.title}
                  </h3>
                  <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '14px', lineHeight: 1.65, color: 'var(--sw-ink-mid)', margin: 0 }}>
                    {val.body}
                  </p>
                </div>
                <span style={{ display: 'block', marginTop: '28px', fontFamily: 'var(--sw-font-display)', fontSize: '13px', fontWeight: 500, color: 'var(--sw-ink-light)' }}>
                  0{idx + 1}
                </span>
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
          <div style={{ border: '1px solid var(--sw-border)', background: 'var(--sw-card-bg)', borderRadius: '24px', padding: 'clamp(36px, 6vw, 64px)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '48px', alignItems: 'center' }}>
              <div>
                <span className="sw-section-header__tag">{l.about.locationTag}</span>
                <h2 id="campus-title" className="sw-section-header__title" style={{ fontSize: '36px' }}>
                  {c.locationTitle}
                </h2>
                <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '15px', lineHeight: 1.7, color: 'var(--sw-ink-mid)', marginBottom: '28px' }}>
                  {c.locationBody}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'var(--sw-font-body)', fontSize: '14px', fontWeight: 600 }}>
                    <MapPin size={18} aria-hidden="true" />
                    <span>{address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'var(--sw-font-body)', fontSize: '14px', fontWeight: 600 }}>
                    <Phone size={18} aria-hidden="true" />
                    <a href={general.phoneHref} style={{ color: 'inherit' }}>{general.phoneDisplay}</a>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Link to="/contact" className="sw-btn--primary" style={{ justifyContent: 'center' }}>
                  <span>{l.about.visitCta}</span>
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={general.mapsQuery}
                  target="_blank"
                  rel="noreferrer"
                  className="sw-btn--ghost"
                  style={{ justifyContent: 'center' }}
                >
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
