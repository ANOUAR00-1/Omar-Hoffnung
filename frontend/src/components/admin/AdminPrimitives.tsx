import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, MoreVertical, type LucideIcon } from 'lucide-react'
import type { PublishState } from '../../store/adminContent'
import type { AdminCopy } from '../../data/adminCopy'

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="admin-page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="admin-page-actions">{actions}</div>}</header>
}

/**
 * One empty state for the whole console: a compact start-aligned block with a
 * quiet icon, one sentence and an optional single action. It sits on hairlines
 * inside the panel instead of drawing its own ruled box.
 */
export function AdminEmptyState({ icon: Icon, action, children }: { icon?: LucideIcon; action?: ReactNode; children: ReactNode }) {
  return <div className="admin-empty">{Icon && <Icon size={18} className="admin-empty-icon" aria-hidden="true" />}<p>{children}</p>{action}</div>
}

export type RowMenuItem = {
  key: string
  label: string
  disabled?: boolean
  destructive?: boolean
  onSelect: () => void
}

/**
 * Compact labelled actions menu for admin rows. A native disclosure gives
 * Enter/Space semantics; real buttons give every item an accessible name.
 * Labels are passed in from the console locale — never from the site i18n.
 * `trigger="icon"` swaps the labelled summary for a 40 px ellipsis button
 * (plan §4) — the keyboard behaviour below is identical either way.
 */
export function AdminRowMenu({ label, items, trigger = 'text' }: { label: string; items: RowMenuItem[]; trigger?: 'text' | 'icon' }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <details
      ref={ref}
      className="admin-row-menu"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary
        className={trigger === 'icon' ? 'admin-row-menu__trigger' : 'button button-outline'}
        aria-label={trigger === 'icon' ? label : undefined}
        title={trigger === 'icon' ? label : undefined}
      >
        {trigger === 'icon'
          ? <MoreVertical size={16} aria-hidden="true" />
          : <>{label}<ChevronDown size={14} aria-hidden="true" /></>}
      </summary>
      <div className="admin-row-menu__panel">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            disabled={item.disabled}
            className={item.destructive ? 'is-destructive' : undefined}
            onClick={() => {
              setOpen(false)
              // An item often opens a dialog (edit wizard, delete confirm).
              // A native <dialog> hands focus back to whatever had it before it
              // opened, so the summary takes it here — that control is still on
              // screen when the dialog closes, this item is not.
              ref.current?.querySelector('summary')?.focus()
              item.onSelect()
            }}
          >{item.label}</button>
        ))}
      </div>
    </details>
  )
}

export function AdminStatus({ status, copy }: { status: PublishState; copy: AdminCopy }) { return <span className={`admin-status ${status === 'published' ? 'is-published' : ''}`}>{status === 'published' ? copy.manager.published : copy.manager.draft}</span> }
