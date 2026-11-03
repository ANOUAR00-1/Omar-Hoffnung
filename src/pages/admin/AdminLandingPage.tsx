import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, FolderOpen, RotateCcw, Search } from 'lucide-react'
import type { Locale } from '../../data/content'
import { getAdminCopy } from '../../data/adminCopy'
import { landingHeroRoutes, landingSections, type LandingField } from '../../data/landingRegistry'
import { landingFieldDefault, resolveLandingImage } from '../../lib/landingResolver'
import { isUsableImageLink } from '../../lib/imageLink'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useLandingContent } from '../../store/landingContent'
import { AdminMediaPicker } from '../../components/admin/AdminMediaPicker'
import { AdminPageHeader } from '../../components/admin/AdminPrimitives'

const contentLocales: Locale[] = ['fr', 'en', 'ar']

const truncate = (value: string, max = 52) => (value.length > max ? `${value.slice(0, max - 1)}…` : value)

/**
 * Names the card or row a repeated field belongs to, so the editor groups
 * "Cours d’allemand A1 → B2" above its title/body/CTA instead of leaving the
 * operator with three identical "Titre" inputs.
 */
function captionFor(field: LandingField, read: (path: string) => string): string {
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

interface LandingFieldRowProps {
  field: LandingField
  contentLocale: Locale
  role: string
  labels: { modified: string; choose: string; invalidUrl: string; original: string; revert: string }
  onCommit: (path: string) => void
  onReset: (path: string) => void
  onBrowse: (path: string) => void
}

function LandingFieldRow({ field, contentLocale, role, labels, onCommit, onReset, onBrowse }: LandingFieldRowProps) {
  const setField = useLandingContent((state) => state.setField)
  const stored = useLandingContent((state) => state.overrides[contentLocale][field.path] ?? '')
  const overrideMap = useLandingContent((state) => state.overrides[contentLocale])
  const authored = useMemo(() => landingFieldDefault(contentLocale, field.path), [contentLocale, field.path])

  const [draft, setDraft] = useState(stored || authored)
  const [invalid, setInvalid] = useState(false)

  // Re-sync when the committed value changes underneath the input: a reset, a
  // section reset, or another language.
  useEffect(() => {
    setDraft(stored || authored)
    setInvalid(false)
  }, [stored, authored])

  const isModified = stored.length > 0
  const inputId = `landing-${field.path.replace(/[^a-zA-Z0-9]/g, '-')}`
  const preview = field.kind === 'image' ? resolveLandingImage(overrideMap, field.path, contentLocale) : ''

  const commit = () => {
    if (field.kind === 'image' && draft.trim() && !isUsableImageLink(draft)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    // Writing the authored text back would store a no-op override.
    if (draft.trim() === authored.trim()) {
      if (isModified) onReset(field.path)
      return
    }
    setField(contentLocale, field.path, draft)
    onCommit(field.path)
  }

  return <div className={`admin-form-field admin-landing-field${isModified ? ' is-modified' : ''}`}>
    <div className="admin-landing-field__top">
      <label htmlFor={inputId}>{role}</label>
      {isModified && <span className="admin-landing-field__flag">{labels.modified}</span>}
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
        onCommit(field.path)
      }}
    >
      {landingHeroRoutes.map((route) => <option key={route} value={route}>{route}</option>)}
    </select>}

    {field.kind === 'text' && <input
      id={inputId}
      type="text"
      maxLength={field.max}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
    />}

    {field.kind === 'image' && <div className="admin-landing-image">
      {preview && <img src={preview} alt="" loading="lazy" />}
      <div className="admin-landing-image__controls">
        <input
          id={inputId}
          type="url"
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

    {isModified && <div className="admin-landing-field__foot">
      <p id={`${inputId}-default`} className="admin-form-hint"><span>{labels.original}</span>{authored || '—'}</p>
      <button type="button" className="admin-landing-field__reset" onClick={() => { onReset(field.path); setDraft(authored) }}>
        <RotateCcw size={13} aria-hidden="true" />
        {labels.revert}
      </button>
    </div>}
  </div>
}

export function AdminLandingPage() {
  const consoleLocale = useAdminLocaleValue()
  const copy = getAdminCopy(consoleLocale)
  const landing = copy.landing
  const [contentLocale, setContentLocale] = useState<Locale>(consoleLocale)
  const overrides = useLandingContent((state) => state.overrides[contentLocale])
  const clearField = useLandingContent((state) => state.clearField)
  const clearPaths = useLandingContent((state) => state.clearPaths)
  const setField = useLandingContent((state) => state.setField)
  const [browsePath, setBrowsePath] = useState<string | null>(null)
  const [term, setTerm] = useState('')
  const [announced, setAnnounced] = useState('')

  const read = useMemo(
    () => (path: string) => overrides[path] || landingFieldDefault(contentLocale, path),
    [overrides, contentLocale],
  )

  const editedBySection = useMemo(() => {
    const counts = new Map<string, number>()
    for (const section of landingSections) {
      counts.set(section.id, section.fields.filter((field) => Boolean(overrides[field.path])).length)
    }
    return counts
  }, [overrides])

  const needle = term.trim().toLowerCase()
  const visibleSections = landingSections
    .map((section) => ({
      section,
      fields: section.fields.filter((field) => {
        if (!needle) return true
        return (
          field.path.toLowerCase().includes(needle)
          || landing.roles[field.role].toLowerCase().includes(needle)
          || read(field.path).toLowerCase().includes(needle)
          || landing.sections[section.id].toLowerCase().includes(needle)
        )
      }),
    }))
    .filter((entry) => entry.fields.length > 0)

  const totalEdited = [...editedBySection.values()].reduce((sum, count) => sum + count, 0)

  return <main className="admin-page">
    <AdminPageHeader
      title={landing.title}
      description={landing.intro}
      actions={<Link to="/" target="_blank" rel="noreferrer" className="button button-outline">
        <ExternalLink size={15} aria-hidden="true" />
        {landing.preview}
      </Link>}
    />
    <p className="admin-notice">{landing.notice}</p>

    <div className="admin-landing-toolbar">
      <div className="admin-landing-locale" role="group" aria-label={landing.language}>
        {contentLocales.map((locale) => <button
          key={locale}
          type="button"
          className={locale === contentLocale ? 'is-active' : ''}
          aria-pressed={locale === contentLocale}
          onClick={() => setContentLocale(locale)}
        >{locale.toUpperCase()}</button>)}
      </div>
      <label className="admin-search admin-landing-search">
        <Search size={15} aria-hidden="true" />
        <span className="visually-hidden">{copy.manager.search}</span>
        <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder={copy.manager.search} />
      </label>
      <p className="admin-landing-count">{totalEdited} {landing.edited}</p>
    </div>

    <p className="admin-landing-status" role="status" aria-live="polite">{announced}</p>

    <div className="admin-landing-sections">
      {visibleSections.map(({ section, fields }) => {
        const edited = editedBySection.get(section.id) ?? 0
        return <details
          className="admin-landing-section"
          key={section.id}
          open={Boolean(needle) || section.id === 'hero'}
        >
          <summary>
            <span className="admin-landing-section__title">{landing.sections[section.id]}</span>
            <span className="admin-landing-section__meta">
              {`${fields.length} ${landing.fields}`}
              {edited > 0 && <em className="admin-landing-section__flag">{edited}</em>}
            </span>
          </summary>

          <div className="admin-landing-section__body">
            {fields.map((field, index) => {
              const caption = captionFor(field, read)
              const previous = index > 0 ? captionFor(fields[index - 1], read) : null
              return <div key={field.path}>
                {caption && caption !== previous && <p className="admin-landing-group">{caption}</p>}
                <LandingFieldRow
                  field={field}
                  contentLocale={contentLocale}
                  role={landing.roles[field.role]}
                  labels={{
                    modified: landing.modified,
                    choose: landing.chooseImage,
                    invalidUrl: landing.invalidUrl,
                    original: landing.reset,
                    revert: landing.revert,
                  }}
                  onCommit={() => setAnnounced(`${landing.sections[section.id]} · ${landing.modified}`)}
                  onReset={(path) => { clearField(contentLocale, path); setAnnounced(`${landing.sections[section.id]} · ${landing.reset}`) }}
                  onBrowse={(path) => setBrowsePath(path)}
                />
              </div>
            })}

            {edited > 0 && <button
              type="button"
              className="admin-landing-section__reset"
              onClick={() => { clearPaths(contentLocale, section.fields.map((field) => field.path)); setAnnounced(`${landing.sections[section.id]} · ${landing.resetSection}`) }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              {landing.resetSection}
            </button>}
          </div>
        </details>
      })}
    </div>

    <AdminMediaPicker
      open={browsePath !== null}
      onClose={() => setBrowsePath(null)}
      onPick={(url) => {
        if (browsePath) {
          setField(contentLocale, browsePath, url)
          setAnnounced(`${landing.library} · ${landing.modified}`)
        }
        setBrowsePath(null)
      }}
      labels={{
        title: landing.library,
        search: copy.mediaLibrary.search,
        allFolders: copy.mediaLibrary.allFolders,
        use: landing.useImage,
        close: copy.manager.close,
        empty: copy.mediaLibrary.empty,
      }}
    />
  </main>
}
