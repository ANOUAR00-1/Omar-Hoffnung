import { useState } from 'react'
import { ArrowDown, ArrowUpRight, BookOpenCheck, ChevronLeft, ChevronRight, MapPin, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale, classroomImages } from '../../data/content'
import { heroSlides } from '../../data/heroSlides'
import { useAdminContent } from '../../store/adminContent'
import { unsplashSrcSet } from '../../lib/images'

function setHighImagePriority(image: HTMLImageElement | null) {
  if (!image) return
  image.setAttribute('fetchpriority', 'high')
  image.setAttribute('sizes', image.dataset.sizes ?? '100vw')
  if (image.dataset.srcset) image.setAttribute('srcset', image.dataset.srcset)
  if (image.dataset.src) image.setAttribute('src', image.dataset.src)
}

export function HomeHeroCarousel() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getContent(locale)
  const slides = heroSlides[locale] ?? heroSlides.fr
  const heroOverride = useAdminContent((state) => state.heroOverrides[locale])
  const images = classroomImages
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState<'next' | 'previous'>('next')
  const [hasInteracted, setHasInteracted] = useState(false)
  // Slide 0 can be overridden from the admin content manager; derive one
  // displayed-slides array so copy, imagery, and dot labels always agree.
  const displayedSlides = slides.map((item, index) => index === 0 ? { ...item, ...heroOverride } : item)
  const slide = displayedSlides[activeIndex]
  const transitionClass = hasInteracted ? `hero-slide-in-${direction}` : ''

  const goTo = (nextIndex: number) => {
    if (nextIndex === activeIndex) return
    setDirection(nextIndex > activeIndex || (activeIndex === slides.length - 1 && nextIndex === 0) ? 'next' : 'previous')
    setHasInteracted(true)
    setActiveIndex(nextIndex)
  }

  const goPrevious = () => goTo((activeIndex - 1 + slides.length) % slides.length)
  const goNext = () => goTo((activeIndex + 1) % slides.length)

  return <section className="hero-section" aria-roledescription="carousel" aria-label={copy.home.kicker}>
    <div className="hero-copy">
      <div key={`copy-${activeIndex}`} className={`hero-slide-copy ${transitionClass}`} role="group" aria-roledescription="slide" aria-label={`${copy.common.slide} ${activeIndex + 1} / ${slides.length}`}>
        <p className="eyebrow"><span className="eyebrow-dot" />{copy.home.kicker}</p>
        <h1>{slide.title}</h1>
        <p className="hero-description">{slide.body}</p>
        <div className="hero-actions"><Link to={slide.primaryTo} className="button button-primary">{slide.primary}<ArrowUpRight size={18} /></Link><Link to={slide.secondaryTo} className="button button-outline"><MessageCircle size={17} />{slide.secondary}</Link></div>
        <div className="hero-note"><span className="note-check"><BookOpenCheck size={14} /></span>{slide.note}</div>
      </div>
      <div className="hero-carousel-controls">
        <button className="icon-button hero-carousel-arrow" type="button" onClick={goPrevious} aria-label={copy.common.previous}><ChevronLeft size={19} /></button>
        <div className="hero-slide-dots" role="group" aria-label={copy.common.slide}>
          {displayedSlides.map((item, index) => <button key={`${index}-${item.title}`} type="button" className={`hero-slide-dot ${index === activeIndex ? 'is-active' : ''}`} aria-label={`${copy.common.slide} ${index + 1}: ${item.title}`} aria-pressed={index === activeIndex} onClick={() => goTo(index)} />)}
        </div>
        <button className="icon-button hero-carousel-arrow" type="button" onClick={goNext} aria-label={copy.common.next}><ChevronRight size={19} /></button>
        <span className="visually-hidden" aria-live="polite" aria-atomic="true">{copy.common.slide} {activeIndex + 1} / {slides.length}</span>
      </div>
    </div>
    <div className="hero-visual"><img key={slide.image} ref={setHighImagePriority} className={transitionClass} data-src={images[slide.image]} data-srcset={unsplashSrcSet(images[slide.image])} data-sizes="(max-width: 680px) 92vw, 52vw" width="1200" height="800" alt={slide.imageAlt} decoding="async" /><div className="photo-label"><span className="photo-label-icon"><BookOpenCheck size={16} /></span><span><strong>{copy.common.school}</strong><small>{slide.photoLabel}</small></span></div><div className="location-pin"><MapPin size={17} /><span>{copy.common.location}</span></div></div>
    <a className="scroll-cue" href="#welcome"><span><ArrowDown size={15} /></span>{copy.common.discover}</a>
  </section>
}
