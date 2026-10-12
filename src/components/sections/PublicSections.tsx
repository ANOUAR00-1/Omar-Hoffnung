import type { ReactNode } from 'react'
import { ArrowUpRight, Instagram, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { m } from 'motion/react'
import { getContent } from '../../data/content'
import { useInstagramUrl } from '../../store/siteSettings'
import { useTranslation } from 'react-i18next'
import { unsplashSrcSet } from '../../lib/images'
import { revealItemProps } from '../motion/Reveal'
import sectionHeadingStyles from './SectionHeading.module.css'

export function PageHero({ eyebrow, title, body, image, imageAlt }: { eyebrow: string; title: string; body: string; image?: string; imageAlt?: string }) {
  const { t, i18n } = useTranslation()
  const copy = getContent(i18n.language).common
  return <section className={`page-hero ${image ? 'page-hero-with-image' : ''}`}><m.div className="page-hero-copy" {...revealItemProps(0, 16)}><nav className="breadcrumbs" aria-label={copy.breadcrumb}><Link to="/">{t('nav.home')}</Link><span aria-hidden="true">/</span><span aria-current="page">{eyebrow}</span></nav><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-lead">{body}</p></m.div>{image && <div className="page-hero-image"><img src={image} srcSet={unsplashSrcSet(image)} sizes="(max-width: 680px) 92vw, 48vw" width="1200" height="800" alt={imageAlt ?? ''} decoding="async" /></div>}</section>
}

export function SectionHeading({ title, body, align = 'start' }: { title: string; body?: string; align?: 'start' | 'center' }) { return <m.div className={`${sectionHeadingStyles.root} ${align === 'center' ? sectionHeadingStyles.center : ''}`} {...revealItemProps()}><h2 className={sectionHeadingStyles.title}>{title}</h2>{body && <p className={sectionHeadingStyles.body}>{body}</p>}</m.div> }

export function ContactBand({ title, body, secondary = false }: { title: string; body: string; secondary?: boolean }) {
  const copy = getContent(useTranslation().i18n.language)
  const instagramUrl = useInstagramUrl()
  return <m.section className={`contact-band ${secondary ? 'contact-band-secondary' : ''}`} {...revealItemProps()}><div><h2>{title}</h2><p>{body}</p></div><div className="contact-band-actions"><Link className="button button-light" to="/contact"><MessageCircle size={17} />{copy.common.contact}</Link><a className="button button-band-outline" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={17} />Instagram</a></div></m.section>
}

export function InstagramLink({ children }: { children?: ReactNode }) { const copy = getContent(useTranslation().i18n.language); const instagramUrl = useInstagramUrl(); return <a className="text-link" href={instagramUrl} target="_blank" rel="noreferrer">{children ?? copy.common.instagram}<ArrowUpRight size={17} /></a> }
