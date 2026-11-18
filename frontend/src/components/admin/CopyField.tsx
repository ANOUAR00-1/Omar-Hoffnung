import { useEffect, useMemo, useState } from 'react'
import { FolderOpen, RotateCcw } from 'lucide-react'
import type { Locale } from '../../data/content'
import type { CopyField as CopyFieldDef } from '../../data/pageRegistry'
import { publicRoutes } from '../../data/pageRegistry'
import { landingFieldDefault, resolveLandingImage } from '../../lib/landingResolver'
import { isUsableImageLink } from '../../lib/imageLink'
import { useLandingContent } from '../../store/landingContent'

/**
 * Names the card or row a repeated field belongs to, so the editor groups
 * "Cours d'allemand A1 → B2" above its title/body/CTA instead of leaving the
 * operator with three identical "Titre" inputs.
 */
export function fieldCaption(field: CopyFieldDef, read: (path: string) => string): string {
  if (field.group) return truncate(read(field.group))
  const match = /^(.+)\.(\d+)\.[^.]+$/.exec(field.path)
  if (!match) return ''
  const base = `${match[1]}.${match[2]}`
  for (const key of ['titleLead', 'title', 'name', 'q', 'label']) {
    const value = read(`${base}.${key}`)
    if (value.trim()) return truncate(value)
  }
  return ''
}

const truncate = (value: string, max = 52) => (value.length > max ? `${value.slice(0, max - 1)}…` : value)

type CopyFieldProps = {
  field: CopyFieldDef
  contentLocale: Locale
  /** Translated role label from `copy.landing.roles`. */
  role: string
  labels: { modified: string; choose: string; invalidUrl: string; original: string; revert: string }
  onCommit?: (path: string) => void
  onReset?: (path: string) => void
  onBrowse: (path: string) => void
}

/**
 * One authored copy slot. The three text kinds commit on blur, a select commits
 * immediately, and images validate the link before it reaches the store. A
 * blank draft reverts to the authored value rather than saving an empty heading.
 */
export function CopyField({ field, contentLocale, role, labels, onCommit, onReset, onBrowse }: CopyFieldProps) {
  const setField = useLandingContent((state) => state.setField)
  const stored = useLandingContent((state) => state.overrides[contentLocale][field.path] ?? '')
  const overrideMap = useLandingContent((state) => state.overrides[contentLocale])
  const authored = useMemo(() => landingFieldDefault(contentLocale, field.path), [contentLocale, field.path])

  const [draft, setDraft] = useState(stored || authored)
  const [invalid, setInvalid] = useState(false)

  // Re-sync when the committed value changes underneath the input: a reset,
  // a section reset, another language, or a pull from the server.
  useEffect(() => {
    setDraft(stored || authored)
    setInvalid(false)
  }, [stored, authored])

  const isModified = stored.length > 0
  const inputId = `copy-${field.path.replace(/[^a-zA-Z0-9]/g, '-')}`
  const preview = field.kind === 'image' ? resolveLandingImage(overrideMap, field.path, contentLocale) : ''

  const commit = () => {
    if (field.kind === 'image' && draft.trim() && !isUsableImageLink(draft)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    if (draft.trim() === authored.trim()) {
      if (isModified) onReset?.(field.path)
      return
    }
    setField(contentLocale, field.path, draft)
    onCommit?.(field.path)
  }

  return <div className={`admin-form-field admin-copy-field${isModified ? ' is-modified' : ''}`}>
    <div className="admin-copy-field__top">
      <label htmlFor={inputId}>{role}</label>
      {isModified && <span className="admin-copy-field__flag">{labels.modified}</span>}
    </div>

    {field.kind === 'textarea' && <textarea
      id={inputId}
      rows={3}
      maxLength={field.max}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      aria-describedby={isModified ? `${inputId}-default` : undefined}
    />}

    {field.kind === 'select' && <select
      id={inputId}
      value={draft || authored}
      onChange={(event) => {
        setDraft(event.target.value)
        setField(contentLocale, field.path, event.target.value)
        onCommit?.(field.path)
      }}
    >
      {publicRoutes.map((route) => <option key={route} value={route}>{route}</option>)}
    </select>}

    {field.kind === 'text' && <input
      id={inputId}
      type="text"
      maxLength={field.max}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
    />}

    {field.kind === 'image' && <div className="admin-copy-image">
      {preview && <img src={preview} alt="" loading="lazy" width={320} height={180} />}
      <div className="admin-copy-image__controls">
        <input
          id={inputId}
          type="url"
          dir="ltr"
          maxLength={field.max}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${inputId}-error` : undefined}
        />
        <button type="button" className="button button-outline" onClick={() => onBrowse(field.path)}>
          <FolderOpen size={15} aria-hidden="true" />
          {labels.choose}
        </button>
      </div>
      {invalid && <p id={`${inputId}-error`} className="admin-form-error" role="alert">{labels.invalidUrl}</p>}
    </div>}

    {isModified && <div className="admin-copy-field__foot">
      <p id={`${inputId}-default`} className="admin-form-hint"><span>{labels.original}</span>{authored || '—'}</p>
      <button type="button" className="admin-copy-field__reset" onClick={() => { onReset?.(field.path); setDraft(authored) }}>
        <RotateCcw size={13} aria-hidden="true" />
        {labels.revert}
      </button>
    </div>}
  </div>
}
