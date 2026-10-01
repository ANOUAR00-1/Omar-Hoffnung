import type { ReactNode } from 'react'
import type { PublishState } from '../../store/adminContent'
import type { AdminCopy } from '../../data/adminCopy'

export function AdminPageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="admin-page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="admin-page-actions">{actions}</div>}</header>
}

export function AdminEmptyState({ children }: { children: ReactNode }) { return <div className="admin-empty">{children}</div> }

export function AdminStatus({ status, copy }: { status: PublishState; copy: AdminCopy }) { return <span className={`admin-status ${status === 'published' ? 'is-published' : ''}`}>{status === 'published' ? copy.manager.published : copy.manager.draft}</span> }
