import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, GraduationCap, ShieldCheck, BookOpen, MessageCircle } from 'lucide-react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'

const supportIcons = [GraduationCap, ShieldCheck, BookOpen]

export function TeamPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getContent(locale)
  const c = copy.team
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const allMembers = useAdminContent((state) => state.records.team)
  const whatsapp = whatsappHref(general.phoneHref)

  // Team profiles only appear once the school has published confirmed people.
  // Until then the section explains how the team can help — no invented staff.
  const members = useMemo(
    () =>
      allMembers
        .filter((record) => record.status === 'published')
        .map((record) => ({ id: record.id, image: record.imageUrl, ...getLocalizedAdminText(record, locale) })),
    [allMembers, locale],
  )

  return (
    <div className="sw-landing">
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="team-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.team.heroKicker}</span>
          </div>

          <h1 id="team-hero-title" className="sw-page-hero__title">
            {c.title}
          </h1>

          <p className="sw-page-hero__lead">{c.body}</p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <Link to="/courses" className="sw-btn--primary">
              <span>{l.team.heroPrimary}</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="sw-btn--ghost">
              <span>{l.team.heroSecondary}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="sw-page-hero__frame">
            <img src={classroomImages.students} alt={copy.common.studentsAlt} loading="eager" />
          </div>
        </div>
      </section>

      {/* ====================================================================
          PEOPLE OR SUPPORT — published profiles, else how the team helps
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="team-grid-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.team.listTag}</span>
            <h2 id="team-grid-title" className="sw-section-header__title">
              {members.length > 0 ? l.team.listTitle : c.noteTitle}
            </h2>
            <p className="sw-section-header__desc">{members.length > 0 ? c.supportTitle : c.noteBody}</p>
          </div>

          <div className="sw-team-grid">
            {members.length > 0
              ? members.map((member) => (
                  <article key={member.id} className="sw-team-card">
                    <div className="sw-team-card__avatar">
                      {member.image ? (
                        <img src={member.image} alt={member.title} loading="lazy" />
                      ) : (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'var(--sw-ink)',
                            color: 'var(--sw-bg)',
                            fontSize: '32px',
                            fontFamily: 'var(--sw-font-display)',
                          }}
                        >
                          {member.title.slice(0, 1)}
                        </div>
                      )}
                    </div>

                    <h3 className="sw-team-card__name">{member.title}</h3>
                    <p className="sw-team-card__role">{member.label}</p>
                    <p className="sw-team-card__bio">{member.summary}</p>
                  </article>
                ))
              : c.supports.map((support, index) => {
                  const Icon = supportIcons[index] ?? GraduationCap
                  return (
                    <article key={support.title} className="sw-team-card">
                      <div className="sw-team-card__avatar">
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'var(--sw-lime)',
                            color: 'var(--sw-ink)',
                          }}
                        >
                          <Icon size={28} aria-hidden="true" />
                        </div>
                      </div>

                      <h3 className="sw-team-card__name">{support.title}</h3>
                      <p className="sw-team-card__bio">{support.body}</p>
                    </article>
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
            <span>{l.team.finalTag}</span>
          </div>

          <h2 className="sw-cta__title">{l.team.finalTitle}</h2>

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
