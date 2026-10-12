import { ArrowUpRight, BookOpen, Globe2, Compass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { unsplashSrcSet } from '../../lib/images'
import { revealItemProps, staggerDelay } from '../../components/motion/Reveal'
import { ContactBand, InstagramLink, PageHero, SectionHeading } from '../../components/sections/PublicSections'

const icons = [<BookOpen key="book" />, <Compass key="compass" />, <Globe2 key="globe" />]
export function StoriesPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getContent(locale)
  const c = copy.stories
  const allStories = useAdminContent((state) => state.records.stories)
  const stories = allStories.filter((story) => story.status === 'published')
  return <main className="public-page">
    <PageHero eyebrow={c.kicker} title={c.title} body={c.body} image={classroomImages.group} imageAlt={copy.common.groupAlt} />
    <section className="goals-section content-width"><SectionHeading title={c.goalsTitle} />{stories.length ? <div className="school-story-grid">{stories.map((story, i) => { const text = getLocalizedAdminText(story, locale); return <m.article className="school-story-card" key={story.id} {...revealItemProps(staggerDelay(i))}><img src={story.imageUrl || classroomImages.group} srcSet={unsplashSrcSet(story.imageUrl || classroomImages.group)} sizes="(max-width: 720px) 94vw, 480px" width="1200" height="800" alt={text.title} loading="lazy" decoding="async" /><div><span className="blog-category">{text.label}</span><h3>{text.title}</h3><p>{text.summary || text.body}</p></div></m.article> })}</div> : <div className="goal-rows">{c.goals.map((goal, i) => <article className="goal-row" key={goal.title}><span className="goal-icon">{icons[i]}</span><span className="goal-number">0{i + 1}</span><div><h3>{goal.title}</h3><p>{goal.body}</p></div><ArrowUpRight className="goal-arrow" size={18} /></article>)}</div>}</section>
    <section className="social-feature"><div className="social-feature-photo"><img src={classroomImages.classroom} srcSet={unsplashSrcSet(classroomImages.classroom)} sizes="(max-width: 680px) 100vw, 50vw" width="1200" height="800" alt={copy.common.classroomAlt} loading="lazy" decoding="async" /></div><div className="social-feature-copy"><p className="eyebrow">Instagram · Omars Hoffnung</p><h2>{c.socialTitle}</h2><p>{c.socialBody}</p><InstagramLink /></div></section>
    <ContactBand title={copy.home.ctaTitle} body={copy.home.ctaBody} />
  </main>
}
