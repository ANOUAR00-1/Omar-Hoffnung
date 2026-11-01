import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, Send, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy } from '../../data/landingCopy'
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

interface ContactFormProps {
  /** Prefixes field ids so the page form and the drawer form can coexist. */
  idPrefix: string
  withAttachment?: boolean
}

export function ContactForm({ idPrefix, withAttachment = true }: ContactFormProps) {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getPhase4Content(locale).contact
  const l = getLandingCopy(locale)
  const saveMessage = useSubmissions((state) => state.saveMessage)

  const [attachment, setAttachment] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const schema = z.object({
    name: z.string().trim().min(2, copy.nameError || 'Le nom est requis'),
    email: z.string().trim().min(1, copy.required || 'E-mail requis').email(copy.invalidEmail || 'E-mail invalide'),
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
      setFileError(copy.fileError)
      return
    }
    setAttachment(file)
    setFileError('')
  }

  const field = (name: string) => `${idPrefix}-${name}`

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="sw-form-grid">
        <div className="sw-form-group">
          <label className="sw-form-label" htmlFor={field('name')}>
            {copy.name}
            <span className="sw-form-required" aria-hidden="true">*</span>
          </label>
          <input
            id={field('name')}
            type="text"
            className="sw-form-input"
            autoComplete="name"
            aria-required="true"
            placeholder={l.contact.namePlaceholder}
            {...register('name')}
          />
          {errors.name && <span className="sw-form-error">{errors.name.message}</span>}
        </div>

        <div className="sw-form-group">
          <label className="sw-form-label" htmlFor={field('email')}>
            {copy.email}
            <span className="sw-form-required" aria-hidden="true">*</span>
          </label>
          <input
            id={field('email')}
            type="email"
            className="sw-form-input"
            autoComplete="email"
            aria-required="true"
            dir="ltr"
            placeholder={l.contact.emailPlaceholder}
            {...register('email')}
          />
          {errors.email && <span className="sw-form-error">{errors.email.message}</span>}
        </div>

        <div className="sw-form-group">
          <label className="sw-form-label" htmlFor={field('phone')}>
            {copy.phone}
          </label>
          <input
            id={field('phone')}
            type="tel"
            className="sw-form-input"
            autoComplete="tel"
            dir="ltr"
            placeholder={l.contact.phonePlaceholder}
            {...register('phone')}
          />
        </div>

        <div className="sw-form-group">
          <label className="sw-form-label" htmlFor={field('subject')}>
            {copy.subject}
          </label>
          <select id={field('subject')} className="sw-form-select" {...register('subject')}>
            <option value="courses">{copy.subjects.courses}</option>
            <option value="level">{copy.subjects.level}</option>
            <option value="other">{copy.subjects.other}</option>
          </select>
        </div>

        <div className="sw-form-group is-full">
          <label className="sw-form-label" htmlFor={field('message')}>
            {copy.message}
            <span className="sw-form-required" aria-hidden="true">*</span>
          </label>
          <textarea
            id={field('message')}
            className="sw-form-textarea"
            aria-required="true"
            placeholder={l.contact.messagePlaceholder}
            {...register('message')}
          />
          {errors.message && <span className="sw-form-error">{errors.message.message}</span>}
        </div>

        {withAttachment && (
          <div className="sw-form-group is-full">
            <label className="sw-form-label" htmlFor={field('attachment')}>
              {copy.attachment}
            </label>
            <div className="sw-form-attach">
              <Upload size={18} aria-hidden="true" />
              <span>{attachment ? attachment.name : l.contact.fileHint}</span>
              <input
                id={field('attachment')}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
              />
            </div>
            {fileError && <span className="sw-form-error">{fileError}</span>}
          </div>
        )}

        <div className="sw-form-group is-full">
          <label className="sw-form-consent">
            <input type="checkbox" {...register('consent')} />
            <span>{copy.consent}</span>
          </label>
          {errors.consent && <span className="sw-form-error">{errors.consent.message}</span>}
        </div>
      </div>

      {submitted && (
        <div className="sw-form-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>
            <strong>{copy.successTitle}</strong> {copy.successBody}
          </span>
        </div>
      )}

      <button type="submit" className="sw-form-submit" disabled={isSubmitting}>
        <span>{isSubmitting ? copy.submitting : copy.submit}</span>
        <Send size={16} aria-hidden="true" />
      </button>
      <p className="sw-form-demo-note">{copy.demoNotice}</p>
    </form>
  )
}
