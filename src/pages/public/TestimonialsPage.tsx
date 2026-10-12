import { ArrowUpRight, Instagram, MessageCircle, Quote, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getContent, classroomImages, type Locale } from '../../data/content'
import { getLocalizedAdminText, useAdminContent } from '../../store/adminContent'
import { unsplashSrcSet } from '../../lib/images'
import { revealItemProps, staggerDelay } from '../../components/motion/Reveal'
import { useInstagramUrl } from '../../store/siteSettings'
import { ContactBand, PageHero, SectionHeading } from '../../components/sections/PublicSections'

export function TestimonialsPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getContent(locale)
  const c = copy.testimonials
  const allTestimonials = useAdminContent((state) => state.records.testimonials)
  const testimonials = allTestimonials.filter((testimonial) => testimonial.status === 'published')
  const instagramUrl = useInstagramUrl()
  return <main className="public-page">
    <PageHero eyebrow={c.kicker} title={c.title} body={c.body} />
    {testimonials.length ? <section className="testimonial-records content-width"><SectionHeading title={c.title} body={c.body} /><div className="testimonial-record-grid">{testimonials.map((testimonial, i) => { const text = getLocalizedAdminText(testimonial, locale); return <m.article className="testimonial-record" key={testimonial.id} {...revealItemProps(staggerDelay(i))}><div className="testimonial-stars" aria-label={`${testimonial.rating} / 5`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={16} fill={index < testimonial.rating ? 'currentColor' : 'none'} />)}</div><Quote size={22} className="testimonial-record-quote" /><blockquote>{text.summary || text.body}</blockquote><p><strong>{text.title}</strong>{text.label && <span>{text.label}</span>}</p></m.article> })}</div></section> : <section className="review-honesty content-width"><div className="review-quote-icon"><Quote size={28} /></div><div className="review-copy"><p className="eyebrow">Omars Hoffnung · Agadir</p><SectionHeading title={c.honestTitle} body={c.honestBody} /><a className="button button-primary" href={instagramUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} />{copy.common.contact}</a></div><div className="review-image"><img src={classroomImages.group} srcSet={unsplashSrcSet(classroomImages.group)} sizes="(max-width: 680px) 94vw, 40vw" width="1200" height="800" alt={copy.common.groupAlt} loading="lazy" decoding="async" /></div></section>}
    <section className="instagram-panel"><div className="content-width instagram-panel-inner"><span className="instagram-large"><Instagram size={28} /></span><div><SectionHeading title={c.socialTitle} body={c.socialBody} /></div><a href={instagramUrl} target="_blank" rel="noreferrer" className="button button-outline">Instagram <ArrowUpRight size={17} /></a></div></section>
    <ContactBand title={copy.home.ctaTitle} body={copy.home.ctaBody} />
  </main>
}
