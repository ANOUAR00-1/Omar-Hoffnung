import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useMediaLibrary } from '../../store/mediaLibrary'

interface AdminMediaPickerProps {
  open: boolean
  onClose: () => void
  onPick: (url: string, alt: string) => void
  labels: {
    title: string
    search: string
    allFolders: string
    use: string
    close: string
    empty: string
  }
}

/**
 * Chooses an image from the media library instead of making the operator
 * retype a URL. Same in-place native <dialog> rule as the wizard: the console
 * theme resolves by DOM ancestry, and showModal() gives the focus trap for free.
 */
export function AdminMediaPicker({ open, onClose, onPick, labels }: AdminMediaPickerProps) {
  const entries = useMediaLibrary((state) => state.entries)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [term, setTerm] = useState('')
  const [folder, setFolder] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (open) {
      setTerm('')
      setFolder('')
    }
  }, [open])

  const folders = useMemo(() => [...new Set(entries.map((entry) => entry.folder).filter(Boolean))], [entries])

  const visible = useMemo(() => {
    const needle = term.trim().toLowerCase()
    return entries.filter((entry) => {
      if (folder && entry.folder !== folder) return false
      if (!needle) return true
      return entry.url.toLowerCase().includes(needle) || entry.alt.toLowerCase().includes(needle)
    })
  }, [entries, folder, term])

  if (!open) return null

  return <dialog
    ref={dialogRef}
    className="ui-dialog admin-picker"
    aria-labelledby="admin-picker-title"
    onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
  >
    <section className="ui-modal admin-picker__sheet">
      <header className="admin-picker__head">
        <h2 id="admin-picker-title">{labels.title}</h2>
        <button type="button" className="admin-picker__close" onClick={onClose} aria-label={labels.close}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="admin-picker__filters">
        <label className="admin-picker__search">
          <Search size={15} aria-hidden="true" />
          <span className="visually-hidden">{labels.search}</span>
          <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder={labels.search} />
        </label>
        <label className="admin-picker__folder">
          <span>{labels.allFolders}</span>
          <select value={folder} onChange={(event) => setFolder(event.target.value)}>
            <option value="">{labels.allFolders}</option>
            {folders.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      </div>

      {visible.length === 0
        ? <p className="admin-picker__empty">{labels.empty}</p>
        : <ul className="admin-picker__grid">
          {visible.map((entry) => <li key={entry.id}>
            <button type="button" className="admin-picker__tile" onClick={() => onPick(entry.url, entry.alt)}>
              <img src={entry.url} alt="" loading="lazy" />
              <span className="admin-picker__meta">
                <span className="admin-picker__name">{entry.alt || entry.folder || entry.url}</span>
                <span className="admin-picker__action">{labels.use}</span>
              </span>
            </button>
          </li>)}
        </ul>}
    </section>
  </dialog>
}
