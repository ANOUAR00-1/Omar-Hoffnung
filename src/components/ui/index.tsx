import { createContext, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import './ui.css'
import './ui-dialog.css'
import { useTranslation } from 'react-i18next'
import { getContent } from '../../data/content'

type Tone = 'primary' | 'secondary' | 'ghost' | 'danger'
export function Button({ tone = 'primary', size = 'md', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: 'sm' | 'md' | 'lg' }) { return <button className={`ui-button ui-${tone} ui-${size} ${className}`} {...props} /> }
export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input className={`ui-input ${props.className ?? ''}`} {...props} /> }
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={`ui-input ui-textarea ${props.className ?? ''}`} {...props} /> }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select className={`ui-input ${props.className ?? ''}`} {...props} /> }
export function Checkbox(props: InputHTMLAttributes<HTMLInputElement>) { return <input type="checkbox" className={`ui-check ${props.className ?? ''}`} {...props} /> }
export function Radio(props: InputHTMLAttributes<HTMLInputElement>) { return <input type="radio" className={`ui-check ${props.className ?? ''}`} {...props} /> }
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) { return <button role="switch" aria-checked={checked} aria-label={label} className={`ui-toggle ${checked ? 'is-on' : ''}`} onClick={() => onChange(!checked)} type="button"><span /></button> }
export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'primary' | 'success' | 'warning' }) { return <span className={`ui-badge badge-${tone}`}>{children}</span> }
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <article className={`ui-card ${className}`}>{children}</article> }
export function Avatar({ name, src }: { name: string; src?: string }) { return <span className="ui-avatar">{src ? <img src={src} alt={name} /> : name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span> }
export function Alert({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'success' | 'error' }) { return <div className={`ui-alert alert-${tone}`} role="status">{children}</div> }
export function ProgressBar({ value, max = 100, label }: { value: number; max?: number; label?: string }) { return <div className="ui-progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}><span style={{ width: `${Math.min(100, Math.max(0, value / max * 100))}%` }} /></div> }
export function Skeleton({ width = '100%', height = 16 }: { width?: string | number; height?: number }) { return <span className="ui-skeleton" style={{ width, height }} aria-hidden="true" /> }
export function SearchInput({ value, onChange, placeholder = 'Rechercher…' }: { value: string; onChange: (value: string) => void; placeholder?: string }) { return <Input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} /> }
export function TagInput({ tags, onChange, labels }: { tags: string[]; onChange: (tags: string[]) => void; labels: { add: string; remove: string } }) { const [value, setValue] = useState(''); return <div className="ui-tag-input">{tags.map((tag) => <Badge key={tag}>{tag}<button type="button" aria-label={`${labels.remove} ${tag}`} onClick={() => onChange(tags.filter((item) => item !== tag))}>×</button></Badge>)}<Input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && value.trim()) { e.preventDefault(); onChange([...tags, value.trim()]); setValue('') } }} aria-label={labels.add} /></div> }
export function FileUpload({ onFiles, accept, multiple = false, label = 'Choisir ou déposer des fichiers' }: { onFiles: (files: FileList | null) => void; accept?: string; multiple?: boolean; label?: string }) {
  const [isDragging, setIsDragging] = useState(false)
  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    onFiles(event.dataTransfer.files)
  }
  return <label className={`ui-upload ${isDragging ? 'is-dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
    <span>{label}</span>
    <input type="file" accept={accept} multiple={multiple} onChange={(event) => onFiles(event.target.files)} />
  </label>
}
export function DatePicker(props: InputHTMLAttributes<HTMLInputElement>) { return <Input type="date" {...props} /> }
export function ColorPicker(props: InputHTMLAttributes<HTMLInputElement>) { return <Input type="color" {...props} /> }
export function Tooltip({ label, children }: { label: string; children: ReactNode }) { return <span className="ui-tooltip" tabIndex={0} aria-label={label}>{children}<span role="tooltip">{label}</span></span> }
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { i18n } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  if (!open) return null
  return <dialog ref={dialogRef} className="ui-dialog" aria-labelledby={titleId} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close() }}>
    <section className="ui-modal"><header><h2 id={titleId}>{title}</h2><Button tone="ghost" autoFocus onClick={() => dialogRef.current?.close()} aria-label={getContent(i18n.language).common.close}>×</Button></header>{children}</section>
  </dialog>
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { i18n } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  if (!open) return null
  return <dialog ref={dialogRef} className="ui-dialog ui-drawer-dialog" aria-labelledby={titleId} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close() }}>
    <aside className="ui-drawer"><header><h2 id={titleId}>{title}</h2><Button tone="ghost" autoFocus onClick={() => dialogRef.current?.close()} aria-label={getContent(i18n.language).common.close}>×</Button></header>{children}</aside>
  </dialog>
}
export function Accordion({ title, children }: { title: string; children: ReactNode }) { return <details className="ui-accordion"><summary>{title}</summary><div>{children}</div></details> }
const TabsContext = createContext<{ id: string; active: string; setActive: (key: string) => void } | null>(null)
export function Tabs({ defaultValue, children }: { defaultValue: string; children: ReactNode }) { const id = useId(); const [active, setActive] = useState(defaultValue); return <TabsContext.Provider value={{ id, active, setActive }}><div className="ui-tabs">{children}</div></TabsContext.Provider> }
export function TabList({ children }: { children: ReactNode }) { return <div role="tablist" className="ui-tab-list">{children}</div> }
export function Tab({ value, children }: { value: string; children: ReactNode }) { const context = useContext(TabsContext); if (!context) throw new Error('Tab must be rendered inside Tabs'); const isActive = context.active === value; return <button type="button" role="tab" id={`${context.id}-tab-${value}`} aria-selected={isActive} aria-controls={`${context.id}-panel-${value}`} className={isActive ? 'is-active' : ''} onClick={() => context.setActive(value)}>{children}</button> }
export function TabPanel({ value, children }: { value: string; children: ReactNode }) { const context = useContext(TabsContext); if (!context) throw new Error('TabPanel must be rendered inside Tabs'); return context.active === value ? <section role="tabpanel" id={`${context.id}-panel-${value}`} aria-labelledby={`${context.id}-tab-${value}`} tabIndex={0} className="ui-tab-panel">{children}</section> : null }
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const { i18n } = useTranslation()
  const common = getContent(i18n.language).common
  return <nav className="ui-pagination" aria-label={common.pagination}><Button tone="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>{common.previous}</Button><span>{page} / {pages}</span><Button tone="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>{common.next}</Button></nav>
}
export function Dropdown({ label, children }: { label: string; children: ReactNode }) { return <details className="ui-dropdown"><summary>{label}</summary><div>{children}</div></details> }
export function DataTable<T extends Record<string, ReactNode>>({ rows, columns }: { rows: T[]; columns: (keyof T)[] }) { return <div className="ui-table-wrap"><table className="ui-table"><thead><tr>{columns.map((col) => <th key={String(col)} scope="col">{String(col)}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{columns.map((col) => <td key={String(col)}>{row[col]}</td>)}</tr>)}</tbody></table></div> }
export function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const { i18n } = useTranslation()
  return <div className="ui-toast" role="status" aria-live="polite">{message}<Button tone="ghost" onClick={onDismiss} aria-label={getContent(i18n.language).common.close}>×</Button></div>
}
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) { const { i18n } = useTranslation(); return <nav aria-label={getContent(i18n.language).common.breadcrumb} className="ui-breadcrumb">{items.map((item, i) => <span key={`${item.label}-${i}`}>{i > 0 && <b aria-hidden="true">/</b>}{item.href ? <a href={item.href}>{item.label}</a> : <span aria-current="page">{item.label}</span>}</span>)}</nav> }
export function Lightbox({ src, alt, open, onClose }: { src: string; alt: string; open: boolean; onClose: () => void }) { return <Modal open={open} onClose={onClose} title={alt}><img className="ui-lightbox-image" src={src} alt={alt} /></Modal> }
export function VideoPlayer({ src, title, poster }: { src: string; title: string; poster?: string }) { return <video controls preload="metadata" poster={poster} className="ui-video"><source src={src} />{title}</video> }
type CropSettings = { horizontal: number; vertical: number; zoom: number }
export function ImageCropper({ src, alt, onCropChange }: { src: string; alt: string; onCropChange?: (settings: CropSettings) => void }) {
  const [crop, setCrop] = useState<CropSettings>({ horizontal: 50, vertical: 50, zoom: 100 })
  const updateCrop = (key: keyof CropSettings, value: number) => {
    const next = { ...crop, [key]: value }
    setCrop(next)
    onCropChange?.(next)
  }
  return <div>
    <div className="ui-image-crop"><img src={src} alt={alt} style={{ objectPosition: `${crop.horizontal}% ${crop.vertical}%`, transform: `scale(${crop.zoom / 100})` }} /></div>
    <div className="ui-image-crop-controls">
      <label>Horizontal crop <input type="range" min="0" max="100" value={crop.horizontal} onChange={(event) => updateCrop('horizontal', Number(event.target.value))} /></label>
      <label>Vertical crop <input type="range" min="0" max="100" value={crop.vertical} onChange={(event) => updateCrop('vertical', Number(event.target.value))} /></label>
      <label>Zoom <input type="range" min="100" max="200" value={crop.zoom} onChange={(event) => updateCrop('zoom', Number(event.target.value))} /></label>
    </div>
  </div>
}
