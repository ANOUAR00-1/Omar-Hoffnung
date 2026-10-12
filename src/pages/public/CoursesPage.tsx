import { ArrowDownRight, ArrowUpRight, Check, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { ContactBand, PageHero, SectionHeading } from '../../components/sections/PublicSections'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useInstagramUrl } from '../../store/siteSettings'
import { revealItemProps, staggerDelay } from '../../components/motion/Reveal'

export function CoursesPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getContent(locale)
  const c = copy.courses
  const allRecords = useAdminContent((state) => state.records.courses)
  const instagramUrl = useInstagramUrl()
  const records = allRecords.filter((record) => record.status === 'published')
  const levels = records.length ? records.map((record) => ({ id:record.id, ...getLocalizedAdminText(record, locale) })) : c.levels.map((level) => ({ id:level.code, title:level.name, label:level.code, summary:level.focus, body:level.body }))
  return <main className="public-page">
    <PageHero eyebrow={c.kicker} title={c.title} body={c.body} image={classroomImages.lesson} imageAlt={copy.common.classroomAlt} />
    <section className="courses-levels content-width"><SectionHeading title={c.levelTitle} body={c.levelBody} /><div className="course-level-list">{levels.map((level, i) => <m.article className={`course-level course-level-${i + 1}`} key={level.id} {...revealItemProps(staggerDelay(i))}><div className="course-level-code">{level.label}</div><div className="course-level-details"><span className="course-focus"><Check size={14} />{level.summary}</span><h3>{level.title}</h3><p>{level.body}</p><Link to="/contact" className="text-link">{copy.common.contact}<ArrowUpRight size={17} /></Link></div><ArrowDownRight className="course-arrow" size={22} /></m.article>)}</div></section>
    <section className="learning-method"><div className="content-width method-layout"><div className="method-intro"><p className="eyebrow">Omars Hoffnung · Agadir</p><h2>{c.methodTitle}</h2><p>{c.methodBody}</p><a className="button button-primary" href={instagramUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} />{copy.common.contact}</a></div><div className="method-steps">{c.methods.map((item, i) => <article className="method-step" key={item.title}><span>{String(i + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div></div></section>
    <section className="faq-section content-width"><SectionHeading title={c.faqTitle} /><div className="faq-list">{c.faq.map((item) => <details key={item.q}><summary>{item.q}<span aria-hidden="true">+</span></summary><p>{item.a}</p></details>)}</div></section>
    <ContactBand title={getContent(useTranslation().i18n.language).home.ctaTitle} body={getContent(useTranslation().i18n.language).home.ctaBody} />
  </main>
}
