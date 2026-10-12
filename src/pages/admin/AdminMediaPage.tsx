import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Check, Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { type Locale } from '../../data/content'
import { useMediaLibrary, type MediaEntry } from '../../store/mediaLibrary'
import { Modal } from '../../components/ui'
import { AdminEmptyState, AdminPageHeader } from '../../components/admin/AdminPrimitives'

type MediaDraft = { id: string; url: string; alt: string; folder: string; useNewFolder: boolean; newFolder: string }

function emptyDraft(): MediaDraft {
  return { id: '', url: '', alt: '', folder: '', useNewFolder: false, newFolder: '' }
}

export function AdminMediaPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getAdminCopy(locale).mediaLibrary
  const entries = useMediaLibrary((state) => state.entries)
  const addEntry = useMediaLibrary((state) => state.addEntry)
  const updateEntry = useMediaLibrary((state) => state.updateEntry)
  const deleteEntry = useMediaLibrary((state) => state.deleteEntry)
  const [search, setSearch] = useState('')
  const [folder, setFolder] = useState('all')
  const [draft, setDraft] = useState<MediaDraft | null>(null)
  const [pendingDelete, setPendingDelete] = useState<MediaEntry | null>(null)
  const [copiedId, setCopiedId] = useState('')
  const [copyError, setCopyError] = useState('')
  const [error, setError] = useState('')
  const copiedTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  const folders = useMemo(() => [...new Set(entries.map((entry) => entry.folder).filter(Boolean))].sort(), [entries])
  const query = search.trim().toLocaleLowerCase(locale)
  const visibleEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (folder === 'all' || entry.folder === folder) &&
          `${entry.alt} ${entry.folder} ${entry.url}`.toLocaleLowerCase(locale).includes(query),
      ),
    [entries, folder, locale, query],
  )

  const startNew = () => {
    setDraft(emptyDraft())
    setError('')
  }
  const startEdit = (entry: MediaEntry) => {
    setDraft({ id: entry.id, url: entry.url, alt: entry.alt, folder: entry.folder, useNewFolder: false, newFolder: '' })
    setError('')
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return
    const url = draft.url.trim()
    const targetFolder = (draft.useNewFolder ? draft.newFolder : draft.folder).trim().toLowerCase().replace(/\s+/g, '-')
    if (!url || !draft.alt.trim() || !targetFolder) {
      setError(copy.empty)
      return
    }
    if (draft.id) updateEntry(draft.id, { url, alt: draft.alt.trim(), folder: targetFolder })
    else addEntry({ url, alt: draft.alt.trim(), folder: targetFolder })
    setDraft(null)
    setError('')
  }

  const copyUrl = async (entry: MediaEntry) => {
    setCopyError('')
    try {
      await navigator.clipboard.writeText(entry.url)
      setCopiedId(entry.id)
      window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => setCopiedId(''), 1600)
    } catch {
      setCopiedId('')
      setCopyError(copy.copyFailed)
    }
  }

  return (
    <main className="admin-page">
      <AdminPageHeader
        title={copy.title}
        description={copy.intro}
        actions={
          <button type="button" className="button button-primary" onClick={startNew}>
            <Plus size={16} />
            {copy.add}
          </button>
        }
      />
      <section className="admin-panel">
        <div className="admin-manager-toolbar">
          <label className="admin-search">
            <span className="visually-hidden">{copy.search}</span>
            <Search size={17} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.search} />
          </label>
          <label className="admin-folder-filter">
            <span className="visually-hidden">{copy.folder}</span>
            <select value={folder} onChange={(event) => setFolder(event.target.value)}>
              <option value="all">{copy.allFolders}</option>
              {folders.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <span className="admin-count">{visibleEntries.length}</span>
        </div>
        {copyError && (
          <p className="field-error" role="alert">
            {copyError}
          </p>
        )}
        {visibleEntries.length ? (
          <div className="media-grid">
            {visibleEntries.map((entry) => (
              <article className="media-card" key={entry.id}>
                <div className="media-thumb">
                  <img src={entry.url} alt={entry.alt} loading="lazy" />
                </div>
                <div className="media-card-copy">
                  <strong className="admin-table-title">{entry.alt || '—'}</strong>
                  <span className="admin-table-subtitle">{entry.folder}</span>
                  <div className="media-card-actions">
                    <button type="button" className="button button-outline" onClick={() => void copyUrl(entry)}>
                      {copiedId === entry.id ? <Check size={15} /> : <Copy size={15} />}
                      {copiedId === entry.id ? copy.copied : copy.copyUrl}
                    </button>
                    <button type="button" className="icon-button" aria-label={copy.edit} onClick={() => startEdit(entry)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={copy.delete}
                      onClick={() => setPendingDelete(entry)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <AdminEmptyState>{copy.empty}</AdminEmptyState>
        )}
      </section>
      {draft && (
        <section className="admin-editor" aria-labelledby="media-editor-title">
          <div className="admin-editor-header">
            <h2 id="media-editor-title">{draft.id ? copy.edit : copy.add}</h2>
            <button type="button" className="button button-outline" onClick={() => setDraft(null)}>
              {copy.cancel}
            </button>
          </div>
          <form onSubmit={submit}>
            <div className="admin-form-grid">
              <div className="admin-form-field is-full">
                <label htmlFor="media-url">{copy.url}</label>
                <input
                  id="media-url"
                  type="url"
                  required
                  value={draft.url}
                  onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                />
              </div>
              <div className="admin-form-field is-full">
                <label htmlFor="media-alt">{copy.alt}</label>
                <input
                  id="media-alt"
                  required
                  value={draft.alt}
                  onChange={(event) => setDraft({ ...draft, alt: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="media-folder">{copy.folder}</label>
                <select
                  id="media-folder"
                  value={draft.useNewFolder ? '__new__' : draft.folder}
                  onChange={(event) =>
                    setDraft({ ...draft, useNewFolder: event.target.value === '__new__', folder: event.target.value })
                  }
                >
                  <option value="">—</option>
                  {folders.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  <option value="__new__">{copy.newFolder}</option>
                </select>
              </div>
              {draft.useNewFolder && (
                <div className="admin-form-field">
                  <label htmlFor="media-new-folder">{copy.newFolder}</label>
                  <input
                    id="media-new-folder"
                    value={draft.newFolder}
                    onChange={(event) => setDraft({ ...draft, newFolder: event.target.value })}
                  />
                </div>
              )}
            </div>
            {draft.url && (
              <div className="media-preview">
                <img src={draft.url} alt={draft.alt || copy.alt} />
              </div>
            )}
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <div className="admin-form-footer">
              <button type="button" className="button button-outline" onClick={() => setDraft(null)}>
                {copy.cancel}
              </button>
              <button type="submit" className="button button-primary">
                {copy.save}
              </button>
            </div>
          </form>
        </section>
      )}
      {pendingDelete && (
        <Modal open onClose={() => setPendingDelete(null)} title={copy.delete}>
          <p>{pendingDelete.alt}</p>
          <div className="admin-form-footer">
            <button type="button" className="button button-outline" onClick={() => setPendingDelete(null)}>
              {copy.cancel}
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                deleteEntry(pendingDelete.id)
                setPendingDelete(null)
              }}
            >
              {copy.delete}
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
