import { ArrowUpRight, BookOpenCheck, Compass, MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useInstagramUrl } from '../../store/siteSettings'
import { unsplashSrcSet } from '../../lib/images'
import { revealItemProps, staggerDelay } from '../../components/motion/Reveal'
import { ContactBand, PageHero, SectionHeading } from '../../components/sections/PublicSections'

const icons = [<BookOpenCheck key="level" />, <MessageCircle key="talk" />, <Compass key="goal" />]
export function TeamPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getContent(locale)
  const c = copy.team
  const allMembers = useAdminContent((state) => state.records.team)
  const members = allMembers.filter((member) => member.status === 'published')
  const instagramUrl = useInstagramUrl()
  return <main className="public-page">
    <PageHero eyebrow={c.kicker} title={c.title} body={c.body} image={classroomImages.students} imageAlt={copy.common.studentsAlt} />
    <section className="support-section content-width"><SectionHeading title={c.supportTitle} />{members.length ? <div className="team-member-grid">{members.map((member, i) => { const text = getLocalizedAdminText(member, locale); return <m.article className="team-member" key={member.id} {...revealItemProps(staggerDelay(i))}>{member.imageUrl ? <img src={member.imageUrl} srcSet={unsplashSrcSet(member.imageUrl)} sizes="(max-width: 720px) 94vw, 480px" width="1200" height="800" alt={text.title} loading="lazy" decoding="async" /> : <span className="team-member-initial" aria-hidden="true">{text.title.slice(0, 1)}</span>}<p className="eyebrow">{text.label}</p><h3>{text.title}</h3><p>{text.summary || text.body}</p></m.article> })}</div> : <div className="support-grid">{c.supports.map((item, i) => <article className="support-item" key={item.title}><span className="support-icon">{icons[i]}</span><h3>{item.title}</h3><p>{item.body}</p><span className="support-index">0{i + 1}</span></article>)}</div>}</section>
    <section className="team-note content-width"><div className="team-note-photo"><img src={classroomImages.lesson} alt={copy.common.classroomAlt} loading="lazy" /></div><div><p className="eyebrow">Omars Hoffnung · Agadir</p><h2>{c.noteTitle}</h2><p>{c.noteBody}</p><a className="text-link" href={instagramUrl} target="_blank" rel="noreferrer">{copy.common.contact}<ArrowUpRight size={17} /></a></div></section>
    <ContactBand title={copy.home.ctaTitle} body={copy.home.ctaBody} />
  </main>
}
