import { BookOpenCheck, Compass, HeartHandshake, MapPin } from 'lucide-react'
import { getContent, classroomImages } from '../../data/content'
import { PageHero, SectionHeading, ContactBand } from '../../components/sections/PublicSections'
import { useTranslation } from 'react-i18next'

const icons = [<HeartHandshake key="heart" />, <BookOpenCheck key="book" />, <Compass key="compass" />]
export function AboutPage() {
  const copy = getContent(useTranslation().i18n.language)
  const c = copy.about
  return <main className="public-page">
    <PageHero eyebrow={c.kicker} title={c.title} body={c.body} image={classroomImages.lesson} imageAlt={copy.common.classroomAlt} />
    <section className="about-story content-width"><div className="about-image"><img src={classroomImages.students} alt={copy.common.studentsAlt} loading="lazy" /></div><div className="about-story-copy"><SectionHeading title={c.storyTitle} body={c.storyBody} /><p className="location-line"><MapPin size={18} />{c.locationTitle}</p><p className="about-location-copy">{c.locationBody}</p></div></section>
    <section className="values-section"><div className="content-width"><SectionHeading title={c.valuesTitle} /><div className="values-list">{c.values.map((item, i) => <article className="value-item" key={item.title}><span className="value-icon">{icons[i]}</span><div><h3>{item.title}</h3><p>{item.body}</p></div></article>)}</div></div></section>
    <section className="address-section content-width"><div><p className="eyebrow">Omars Hoffnung · Agadir</p><h2>{c.locationTitle}</h2><p>{c.locationBody}</p></div><div className="address-mark"><MapPin size={28} /><span>AGADIR</span></div></section>
    <ContactBand title={copy.home.ctaTitle} body={copy.home.ctaBody} />
  </main>
}
