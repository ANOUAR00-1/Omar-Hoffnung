import { ArrowUpRight, BookOpenCheck, Check, Compass, Instagram, MapPin, MessageCircle, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { unsplashSrcSet } from '../../lib/images'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { useInstagramUrl } from '../../store/siteSettings'
import { Reveal, revealItemProps, staggerDelay } from '../../components/motion/Reveal'
import { ContactBand, SectionHeading } from '../../components/sections/PublicSections'
import { BlogPostCard } from '../../components/sections/BlogPostCard'
import { HomeHeroCarousel } from '../../components/sections/HomeHeroCarousel'

const MotionLink = m.create(Link)

export function HomePage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const c = getContent(locale)
  const blogCopy = getPhase4Content(locale).blog
  const allCourses = useAdminContent((state) => state.records.courses)
  const allPosts = useAdminContent((state) => state.blogPosts)
  const instagramUrl = useInstagramUrl()
  const courses = allCourses.filter((record) => record.status === 'published')
  const posts = allPosts.filter((post) => post.status === 'published')
  const levelIcons = [<BookOpenCheck key="learn" />, <UsersRound key="group" />, <Compass key="goal" />]
  return <main>
    <HomeHeroCarousel />
    <section className="trust-strip" id="welcome"><div><span className="trust-mark"><Check size={17} /></span><strong>{c.home.trust}</strong></div><p>{c.home.trustBody}</p></section>
    <section className="home-courses content-width"><div className="home-courses-heading"><SectionHeading title={c.home.coursesTitle} body={c.home.coursesBody} /><Link to="/courses" className="text-link">{c.common.discover}<ArrowUpRight size={17} /></Link></div><div className="home-level-list">{courses.map((record, i) => { const level = getLocalizedAdminText(record, locale); return <MotionLink className="home-level-row" key={record.id} to="/courses" {...revealItemProps(staggerDelay(i))}><span className="home-level-code">{level.label}</span><span className="home-level-title"><strong>{level.title}</strong><small>{level.summary}</small></span><span className="home-level-icon">{levelIcons[i % levelIcons.length]}</span><ArrowUpRight size={19} /></MotionLink> })}</div></section>
    <section className="home-about"><div className="home-about-photo"><img src={classroomImages.students} srcSet={unsplashSrcSet(classroomImages.students)} sizes="(max-width: 680px) 100vw, 50vw" width="1200" height="800" alt={c.common.studentsAlt} loading="lazy" decoding="async" /><span className="home-about-photo-label"><MapPin size={16} />{c.common.location}</span></div><Reveal className="home-about-copy"><p className="eyebrow">{c.about.kicker}</p><h2>{c.home.aboutTitle}</h2><p>{c.home.aboutBody}</p><Link to="/about" className="text-link">{c.common.aboutLink}<ArrowUpRight size={17} /></Link><div className="about-values"><span><Check size={15} />{c.about.values[0].title}</span><span><Check size={15} />{c.about.values[2].title}</span></div></Reveal></section>
    <section className="home-stories content-width"><div className="story-photo"><img src={classroomImages.group} srcSet={unsplashSrcSet(classroomImages.group)} sizes="(max-width: 680px) 94vw, 50vw" width="1200" height="800" alt={c.common.groupAlt} loading="lazy" decoding="async" /><a className="story-photo-link" href={instagramUrl} target="_blank" rel="noreferrer" aria-label={c.common.instagram}><Instagram size={19} /></a></div><Reveal className="story-copy"><p className="eyebrow">Instagram · Omars Hoffnung</p><h2>{c.home.storiesTitle}</h2><p>{c.home.storiesBody}</p><a className="text-link" href={instagramUrl} target="_blank" rel="noreferrer">{c.common.instagram}<ArrowUpRight size={17} /></a></Reveal></section>
    <section className="home-review"><div className="home-review-inner"><div className="review-symbol"><MessageCircle size={24} /></div><div><h2>{c.home.reviewsTitle}</h2><p>{c.home.reviewsBody}</p></div><Link to="/testimonials" className="button button-outline">{c.common.reviews}<ArrowUpRight size={17} /></Link></div></section>
    {posts.length > 0 && <section className="home-blog content-width"><div className="home-blog-heading"><SectionHeading title={blogCopy.title} body={blogCopy.intro} /><Link to="/blog" className="text-link">{blogCopy.backToBlog}<ArrowUpRight size={17} /></Link></div><div className="blog-grid">{posts.slice(0, 3).map((post) => <BlogPostCard key={post.slug} post={post} />)}</div></section>}
    <ContactBand title={c.home.ctaTitle} body={c.home.ctaBody} />
  </main>
}
