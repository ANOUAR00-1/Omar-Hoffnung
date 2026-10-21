import { useMemo, useRef } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, GraduationCap, ShieldCheck, BookOpen, MessageCircle } from 'lucide-react'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { whatsappHref } from '../../data/landingCopy'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useSiteSettings } from '../../store/siteSettings'
import { TextEffect } from '@/components/core/text-effect'

const supportIcons = [GraduationCap, ShieldCheck, BookOpen]

export function TeamPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.team, rootRef)
  const locale = usePublicLocale()
  const { l, c: contentCopy } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const c = contentCopy.team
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

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="team-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.team.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="team-hero-title"
              className="sw-page-hero__title"
            >
              {c.title}
            </TextEffect>

            <p className="sw-page-hero__lead">{c.body}</p>

            <div className="sw-page-hero__actions">
              <Link to="/courses" className="sw-btn--primary">
                <span>{l.team.heroPrimary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="sw-btn--ghost">
                <span>{l.team.heroSecondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.team.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    grid: (
      <section className="sw-section" aria-labelledby="team-grid-title">
        <div className="sw-container">
          <div className="sw-section-header">
            <span className="sw-section-header__tag">{l.team.listTag}</span>
            <TextEffect
              per="word"
              as="h2"
              preset="slide"
              id="team-grid-title"
              className="sw-section-header__title"
            >
              {members.length > 0 ? l.team.listTitle : c.noteTitle}
            </TextEffect>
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
                        <div className="sw-team-card__avatar-fallback">{member.title.slice(0, 1)}</div>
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
                        <div className="sw-team-card__avatar-fallback sw-team-card__avatar-fallback--support">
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
    ),
    cta: (
      <section className="sw-cta">
        <div className="sw-container sw-cta__inner">
          <div className="sw-cta__kicker">
            <span className="sw-cta__dot" />
            <span>{l.team.finalTag}</span>
          </div>

          <TextEffect per="word" as="h2" preset="slide" className="sw-cta__title">
            {l.team.finalTitle}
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
      <PageSections pageId="team" sections={sectionNodes} />
    </div>
  )
}
