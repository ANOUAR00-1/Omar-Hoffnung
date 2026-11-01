import { useEffect, useRef } from 'react'
import { Phone, X, MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { lockBodyScroll } from '../../lib/scrollLock'
import { useSiteSettings } from '../../store/siteSettings'
import { ContactForm } from './ContactForm'

interface ContactDrawerProps {
  open: boolean
  onClose: () => void
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const site = getContent(locale)
  const copy = getPhase4Content(locale).contact
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const whatsapp = whatsappHref(general.phoneHref)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<Element | null>(null)

  // Same contract as the mobile nav drawer: lock the page, move focus in,
  // close on Escape, and hand focus back to whatever opened it.
  useEffect(() => {
    if (!open) return
    triggerRef.current = document.activeElement
    const unlock = lockBodyScroll()
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      unlock()
      document.removeEventListener('keydown', onKeyDown)
      if (triggerRef.current instanceof HTMLElement) triggerRef.current.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="sw-drawer" role="presentation">
      <button type="button" className="sw-drawer__scrim" aria-label={site.common.close} onClick={onClose} tabIndex={-1} />
      <section className="sw-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="contact-drawer-title">
        <header className="sw-drawer__head">
          <button type="button" className="sw-drawer__close" onClick={onClose} ref={closeRef}>
            <span>{site.common.close}</span>
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="sw-drawer__body">
          <h2 id="contact-drawer-title" className="sw-drawer__title">{copy.formTitle}</h2>
          <p className="sw-drawer__intro">{copy.formIntro}</p>

          <p className="sw-drawer__quick">
            <a href={general.phoneHref} dir="ltr">
              <Phone size={15} aria-hidden="true" />
              <span>{general.phoneDisplay}</span>
            </a>
            <a href={whatsapp} target="_blank" rel="noreferrer">
              <MessageCircle size={15} aria-hidden="true" />
              <span>{l.contact.whatsappCta}</span>
            </a>
          </p>

          <ContactForm idPrefix="drawer" withAttachment={false} />
        </div>
      </section>
    </div>
  )
}
