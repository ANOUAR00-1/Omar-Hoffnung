import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MapPin, Phone, Mail, MessageCircle, ArrowRight, CheckCircle2, Clock, Upload } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { getContent } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy, whatsappHref } from '../../data/landingCopy'
import { useSiteSettings } from '../../store/siteSettings'
import { useSubmissions } from '../../store/submissions'

type Subject = 'courses' | 'level' | 'other'
type ContactValues = {
  name: string
  email: string
  phone: string
  subject: Subject
  message: string
  consent: boolean
}

export function ContactPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as 'fr' | 'en' | 'ar'
  const site = getContent(locale)
  const copy = getPhase4Content(locale).contact
  const l = getLandingCopy(locale)
  const general = useSiteSettings((state) => state.general)
  const whatsapp = whatsappHref(general.phoneHref)
  const saveMessage = useSubmissions((state) => state.saveMessage)
  const [attachment, setAttachment] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const schema = z.object({
    name: z.string().trim().min(2, copy.nameError || 'Le nom est requis'),
    email: z.string().trim().min(1, copy.required || 'Email requis').email(copy.invalidEmail || 'Email invalide'),
    phone: z.string().trim(),
    subject: z.enum(['courses', 'level', 'other']),
    message: z.string().trim().min(10, copy.messageError || 'Votre message doit contenir au moins 10 caractères'),
    consent: z.boolean().refine(Boolean, copy.consentError || 'Veuillez accepter le traitement de vos données'),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    if (file && file.size > 5 * 1024 * 1024) {
      setAttachment(null)
      setFileError('Le fichier ne doit pas dépasser 5 Mo.')
      return
    }
    setAttachment(file)
    setFileError('')
  }

  return (
    <div className="sw-landing">
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="contact-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.contact.heroKicker}</span>
          </div>

          <h1 id="contact-hero-title" className="sw-page-hero__title">
            {l.contact.heroTitleLead}
            <em>{l.contact.heroTitleEm}</em>
            {l.contact.heroTitleTail}
          </h1>

          <p className="sw-page-hero__lead">
            {site.contact.body}
          </p>
        </div>
      </section>

      {/* ====================================================================
          CONTACT & FORM SECTION
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="form-heading">
        <div className="sw-container">
          <div className="sw-contact-layout">
            {/* Campus Info Left Column */}
            <div>
              <div className="sw-contact-info-card">
                <span className="sw-section-header__tag">{l.contact.detailsTag}</span>
                <h2 style={{ fontFamily: 'var(--sw-font-display)', fontSize: '28px', fontWeight: 400, margin: '0 0 28px' }}>
                  {general.siteName} · {general.city}
                </h2>

                <div className="sw-contact-detail">
                  <MapPin size={20} aria-hidden="true" />
                  <div>
                    <h4>{copy.addressTitle}</h4>
                    <p>{general.address[locale] || general.address.fr}</p>
                  </div>
                </div>

                <div className="sw-contact-detail">
                  <Phone size={20} aria-hidden="true" />
                  <div>
                    <h4>{copy.phoneTitle}</h4>
                    <p>
                      <a href={general.phoneHref} style={{ color: 'inherit' }}>{general.phoneDisplay}</a>
                    </p>
                  </div>
                </div>

                {general.contactEmail && (
                  <div className="sw-contact-detail">
                    <Mail size={20} aria-hidden="true" />
                    <div>
                      <h4>{l.contact.emailTitle}</h4>
                      <p><a href={`mailto:${general.contactEmail}`} style={{ color: 'inherit' }}>{general.contactEmail}</a></p>
                    </div>
                  </div>
                )}

                <div className="sw-contact-detail">
                  <Clock size={20} aria-hidden="true" />
                  <div>
                    <h4>{copy.hoursTitle}</h4>
                    <p>{copy.hoursBody}</p>
                  </div>
                </div>

                <div style={{ marginTop: '36px', paddingTop: '28px', borderTop: '1px solid var(--sw-border)' }}>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="sw-btn--whatsapp"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    <span>{l.contact.whatsappCta}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Swiss Form Right Column */}
            <div>
              <div className="sw-form-card">
                <h2 id="form-heading" style={{ fontFamily: 'var(--sw-font-display)', fontSize: '26px', fontWeight: 400, margin: '0 0 10px' }}>
                  {copy.formTitle}
                </h2>
                <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '14px', color: 'var(--sw-ink-mid)', margin: '0 0 32px' }}>
                  {copy.formIntro}
                </p>

                {submitted && (
                  <div className="sw-form-success" role="status">
                    <CheckCircle2 size={20} style={{ display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom' }} aria-hidden="true" />
                    <strong>{copy.successTitle}</strong> {copy.successBody}
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  {/* Name */}
                  <div className="sw-form-group">
                    <label className="sw-form-label" htmlFor="contact-name">
                      {copy.name}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      className="sw-form-input"
                      autoComplete="name"
                      placeholder={l.contact.namePlaceholder}
                      {...register('name')}
                    />
                    {errors.name && <span className="sw-form-error">{errors.name.message}</span>}
                  </div>

                  {/* Email & Phone Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="sw-form-group">
                      <label className="sw-form-label" htmlFor="contact-email">
                        {copy.email}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        className="sw-form-input"
                        autoComplete="email"
                        placeholder={l.contact.emailPlaceholder}
                        {...register('email')}
                      />
                      {errors.email && <span className="sw-form-error">{errors.email.message}</span>}
                    </div>

                    <div className="sw-form-group">
                      <label className="sw-form-label" htmlFor="contact-phone">
                        {copy.phone}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        className="sw-form-input"
                        autoComplete="tel"
                        placeholder={l.contact.phonePlaceholder}
                        {...register('phone')}
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="sw-form-group">
                    <label className="sw-form-label" htmlFor="contact-subject">
                      {copy.subject}
                    </label>
                    <select id="contact-subject" className="sw-form-select" {...register('subject')}>
                      <option value="courses">{copy.subjects.courses}</option>
                      <option value="level">{copy.subjects.level}</option>
                      <option value="other">{copy.subjects.other}</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div className="sw-form-group">
                    <label className="sw-form-label" htmlFor="contact-message">
                      {copy.message}
                    </label>
                    <textarea
                      id="contact-message"
                      className="sw-form-textarea"
                      placeholder={l.contact.messagePlaceholder}
                      {...register('message')}
                    />
                    {errors.message && <span className="sw-form-error">{errors.message.message}</span>}
                  </div>

                  {/* Document Attachment */}
                  <div className="sw-form-group">
                    <label className="sw-form-label" htmlFor="contact-attachment">
                      {copy.attachment}
                    </label>
                    <div
                      style={{
                        border: '1px dashed var(--sw-border)',
                        padding: '16px',
                        background: 'var(--sw-bg)',
                        textAlign: 'center',
                        position: 'relative',
                        cursor: 'pointer',
                      }}
                    >
                      <Upload size={20} style={{ color: 'var(--sw-ink-mid)', margin: '0 auto 6px' }} />
                      <span style={{ fontFamily: 'var(--sw-font-body)', fontSize: '13px', color: 'var(--sw-ink-mid)', display: 'block' }}>
                        {attachment ? attachment.name : l.contact.fileHint}
                      </span>
                      <input
                        id="contact-attachment"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={handleFileChange}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          opacity: 0,
                          cursor: 'pointer',
                          width: '100%',
                        }}
                      />
                    </div>
                    {fileError && <span className="sw-form-error">{fileError}</span>}
                  </div>

                  {/* Consent Checkbox */}
                  <div className="sw-form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--sw-ink-mid)', cursor: 'pointer' }}>
                      <input type="checkbox" {...register('consent')} />
                      <span>{copy.consent || 'J’accepte que mes données soient traitées pour le suivi de ma demande.'}</span>
                    </label>
                    {errors.consent && <span className="sw-form-error">{errors.consent.message}</span>}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="sw-btn--primary"
                    disabled={isSubmitting}
                    style={{ width: '100%', justifyContent: 'center', padding: '16px' }}
                  >
                    <span>{isSubmitting ? copy.submitting : copy.submit}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
