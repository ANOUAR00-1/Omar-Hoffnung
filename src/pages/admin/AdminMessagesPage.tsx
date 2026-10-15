import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { getPhase4Content } from '../../data/phase4'
import { useSubmissions } from '../../store/submissions'
import { Modal } from '../../components/ui'
import { AdminEmptyState, AdminPageHeader } from '../../components/admin/AdminPrimitives'

export function AdminMessagesPage() {
  const { i18n } = useTranslation()
  const copy = getAdminCopy(i18n.language)
  const subjectLabels = getPhase4Content(i18n.language).contact.subjects
  const messages = useSubmissions((state) => state.messages)
  const markMessageRead = useSubmissions((state) => state.markMessageRead)
  const deleteMessage = useSubmissions((state) => state.deleteMessage)
  const newsletterEmails = useSubmissions((state) => state.newsletterEmails)
  const [selectedId, setSelectedId] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const selected = messages.find((message) => message.id === selectedId) ?? messages[0]
  const pendingDelete = messages.find((message) => message.id === pendingDeleteId) ?? null

  return <main className="admin-page">
    <AdminPageHeader title={copy.messageManager.title} description={copy.messageManager.intro} />
    <p className="admin-notice">{copy.messageManager.demo}</p>
    {messages.length ? <section className="admin-message-grid">
      <div className="admin-panel" aria-label={copy.messageManager.title}>{messages.map((message) => <button key={message.id} type="button" className={`admin-message-row${selected?.id === message.id ? ' is-selected' : ''}${message.isRead ? '' : ' is-unread'}`} onClick={() => { setSelectedId(message.id); markMessageRead(message.id) }}>
        <strong>{message.name}</strong><span>{message.isRead ? copy.messageManager.read : copy.messageManager.unread}</span><span className="admin-message-subject">{subjectLabels[message.subject as keyof typeof subjectLabels] ?? message.subject}</span><time dateTime={message.createdAt}>{new Intl.DateTimeFormat(i18n.language, { dateStyle:'medium' }).format(new Date(message.createdAt))}</time>
      </button>)}</div>
      {selected && <article className="admin-panel admin-message-detail"><div className="admin-panel-heading"><div><h2>{selected.name}</h2><p>{selected.email}</p></div><button className="button button-outline" type="button" onClick={() => setPendingDeleteId(selected.id)}>{copy.messageManager.delete}</button></div><p><strong>{copy.messageManager.subject}:</strong> {subjectLabels[selected.subject as keyof typeof subjectLabels] ?? selected.subject}</p><p><strong>{copy.manager.label}:</strong> {selected.phone || '—'}</p><p>{selected.message}</p>{selected.attachmentName && <p>{selected.attachmentName}</p>}<a className="button button-primary" href={`mailto:${selected.email}?subject=${encodeURIComponent(selected.subject)}`}>{copy.messageManager.email}</a></article>}
    </section> : <section className="admin-panel"><AdminEmptyState>{copy.messageManager.empty}</AdminEmptyState></section>}
    {pendingDelete && <Modal open onClose={() => setPendingDeleteId(null)} title={copy.manager.confirmDelete}>
      <p>{pendingDelete.name} — {subjectLabels[pendingDelete.subject as keyof typeof subjectLabels] ?? pendingDelete.subject}</p>
      <div className="admin-form-footer">
        <button type="button" className="button button-outline" onClick={() => setPendingDeleteId(null)}>{copy.manager.cancel}</button>
        <button type="button" className="button button-danger" onClick={() => { deleteMessage(pendingDelete.id); if (selectedId === pendingDelete.id) setSelectedId(''); setPendingDeleteId(null) }}>{copy.manager.delete}</button>
      </div>
    </Modal>}
    <section className="admin-panel admin-subscribers" aria-label={copy.subscribers.title}>
      <div className="admin-panel-heading">
        <div>
          <h2>{copy.subscribers.title}</h2>
          <p>{copy.subscribers.intro}</p>
        </div>
        <span className="admin-count">{copy.subscribers.count} · {newsletterEmails.length}</span>
      </div>
      {newsletterEmails.length > 0 ? (
        <ul className="admin-subscribers-list">
          {newsletterEmails.map((email) => (
            <li key={email}>
              <span>{email}</span>
              <a className="text-link" href={`mailto:${email}`}>{copy.messageManager.email}</a>
            </li>
          ))}
        </ul>
      ) : (
        <AdminEmptyState>{copy.subscribers.empty}</AdminEmptyState>
      )}
    </section>
  </main>
}
