import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Instagram, MapPin, Phone } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { getContent } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { useSiteSettings } from '../../store/siteSettings'
import { useSubmissions } from '../../store/submissions'
import { PageHero } from '../../components/sections/PublicSections'
import { FileUpload } from '../../components/ui'

type Subject = 'courses' | 'level' | 'other'
type ContactValues = { name: string; email: string; phone: string; subject: Subject; message: string; consent: boolean }

export function ContactPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as 'fr' | 'en' | 'ar'
  const site = getContent(locale)
  const copy = getPhase4Content(locale).contact
  const general = useSiteSettings((state) => state.general)
  const saveMessage = useSubmissions((state) => state.saveMessage)
  const [attachment, setAttachment] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const schema = z.object({
    name: z.string().trim().min(2, copy.nameError),
    email: z.string().trim().min(1, copy.required).email(copy.invalidEmail),
    phone: z.string().trim(),
    subject: z.enum(['courses', 'level', 'other']),
    message: z.string().trim().min(10, copy.messageError),
    consent: z.boolean().refine(Boolean, copy.consentError),
  })
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', subject: 'courses', message: '', consent: false },
  })

  const onSubmit = (values: ContactValues) => {
    if (fileError) return
    saveMessage({ ...values, attachmentName: attachment?.name })
    setSubmitted(true)
    setAttachment(null)
    reset()
  }

  const handleFileSelection = (files: FileList | null) => {
    const selected = files?.item(0) ?? null
    if (selected && selected.size > 5 * 1024 * 1024) {
      setAttachment(null)
      setFileError(copy.fileError)
      return
    }
    setAttachment(selected)
    setFileError('')
  }

  return <main className="public-page contact-page">
    <PageHero eyebrow={site.contact.kicker} title={site.contact.title} body={site.contact.body} />
    <section className="contact-details content-width" aria-label={site.contact.title}>
      <div className="contact-detail"><span><MapPin /></span><div><h2>{copy.addressTitle}</h2><p>{general.address[locale] || site.contact.address}</p><a href={general.mapsQuery} target="_blank" rel="noreferrer">{site.common.mapLink}</a></div></div>
      <div className="contact-detail"><span><Phone /></span><div><h2>{copy.phoneTitle}</h2><p>{general.phoneDisplay}</p><a href={general.phoneHref}>{site.common.callLink}</a></div></div>
      <div className="contact-detail"><span><Instagram /></span><div><h2>{copy.socialTitle}</h2><p>{general.instagramHandle}</p><a href={general.instagramUrl} target="_blank" rel="noreferrer">{site.common.instagram}</a></div></div>
    </section>
    <section className="contact-form-section"><div className="content-width contact-form-layout">
      <div className="contact-form-intro"><p className="eyebrow">Omars Hoffnung · Agadir</p><h2>{copy.formTitle}</h2><p>{copy.formIntro}</p><div className="contact-hours"><h3>{copy.hoursTitle}</h3><p>{copy.hoursBody}</p></div></div>
      {submitted ? <div className="contact-success" role="status" aria-live="polite"><span className="success-mark">✓</span><h2>{copy.successTitle}</h2><p>{copy.successBody}</p><button className="button button-outline" type="button" onClick={() => setSubmitted(false)}>{site.common.contact}</button></div> : <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <p className="form-demo-note">{copy.demoNotice}</p>
        <div className="form-field"><label htmlFor="contact-name">{copy.name}</label><input id="contact-name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} {...register('name')} />{errors.name && <span className="field-error" id="contact-name-error" role="alert">{errors.name.message}</span>}</div>
        <div className="form-row"><div className="form-field"><label htmlFor="contact-email">{copy.email}</label><input id="contact-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} {...register('email')} />{errors.email && <span className="field-error" id="contact-email-error" role="alert">{errors.email.message}</span>}</div><div className="form-field"><label htmlFor="contact-phone">{copy.phone}</label><input id="contact-phone" type="tel" autoComplete="tel" {...register('phone')} /></div></div>
        <div className="form-field"><label htmlFor="contact-subject">{copy.subject}</label><select id="contact-subject" {...register('subject')}><option value="courses">{copy.subjects.courses}</option><option value="level">{copy.subjects.level}</option><option value="other">{copy.subjects.other}</option></select></div>
        <div className="form-field"><label htmlFor="contact-message">{copy.message}</label><textarea id="contact-message" rows={5} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} {...register('message')} />{errors.message && <span className="field-error" id="contact-message-error" role="alert">{errors.message.message}</span>}</div>
        <div className="form-field"><span className="form-label">{copy.attachment}</span><FileUpload label={attachment?.name ?? copy.attachment} accept=".pdf,image/png,image/jpeg" onFiles={handleFileSelection} />{fileError && <span className="field-error" role="alert">{fileError}</span>}</div>
        <label className="checkbox-label"><input type="checkbox" aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'contact-consent-error' : undefined} {...register('consent')} /><span>{copy.consent}</span></label>{errors.consent && <span className="field-error" id="contact-consent-error" role="alert">{errors.consent.message}</span>}
        <button className="button button-primary contact-submit" type="submit" disabled={isSubmitting}>{copy.submit}</button>
      </form>}
    </div></section>
    <section className="contact-map content-width"><div><p className="eyebrow">{general.city} · Cité Salam</p><h2>{copy.mapTitle}</h2><p>{general.address[locale] || site.contact.address}</p></div><iframe title={copy.mapTitle} src="https://maps.google.com/maps?q=Rue+Iligh+20+Cite+Salam+Agadir+Morocco&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></section>
    <section className="contact-faq content-width"><h2>{copy.faqTitle}</h2><div className="faq-list">{copy.faq.map((item) => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div></section>
  </main>
}
