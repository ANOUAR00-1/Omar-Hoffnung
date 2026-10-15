import { BookOpenText, FileText, MessageSquare, UsersRound, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminContent } from '../../store/adminContent'
import { useSubmissions } from '../../store/submissions'
import { AdminEmptyState, AdminPageHeader } from '../../components/admin/AdminPrimitives'

export function AdminDashboardPage() {
  const { i18n } = useTranslation()
  const copy = getAdminCopy(i18n.language)
  const courses = useAdminContent((state) => state.records.courses)
  const team = useAdminContent((state) => state.records.team)
  const testimonials = useAdminContent((state) => state.records.testimonials)
  const posts = useAdminContent((state) => state.blogPosts)
  const activities = useAdminContent((state) => state.activities)
  const messages = useSubmissions((state) => state.messages)
  const unread = messages.filter((message) => !message.isRead).length
  const pendingTestimonials = testimonials.filter((testimonial) => testimonial.status === 'draft').length
  const sampleVisits = [12, 18, 15, 23, 19, 28, 24].map((visits, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    return { day:new Intl.DateTimeFormat(i18n.language, { weekday:'short' }).format(date), visits }
  })
  const stats = [
    { label:copy.stats.courses,value:courses.length,icon:BookOpenText },
    { label:copy.stats.posts,value:posts.length,icon:FileText },
    { label:copy.stats.team,value:team.length,icon:UsersRound },
    { label:copy.stats.messages,value:messages.length,icon:MessageSquare, detail:unread ? `${unread} ${copy.pending.toLowerCase()}` : undefined },
  ]
  const activityText = (action: string) => action === 'created' ? copy.manager.created : action === 'deleted' ? copy.manager.removed : copy.manager.updated

  return <main className="admin-page">
    <AdminPageHeader title={copy.dashboardTitle} description={copy.dashboardIntro} />
    <section className="admin-stats" aria-label={copy.dashboard}>
      {stats.map(({ label, value, icon:Icon, detail }) => <article className="admin-stat" key={label}><span className="admin-stat-label"><Icon size={17} aria-hidden="true" />{label}</span><strong className="admin-stat-value">{value}</strong>{detail && <small>{detail}</small>}</article>)}
    </section>
    <section className="admin-dashboard-columns">
      <div><div className="admin-panel-heading"><h2>{copy.quickActions}</h2></div><div className="admin-quick-actions"><Link className="button button-primary" to="/admin/courses"><Plus size={16} aria-hidden="true" />{copy.collections.courses}</Link><Link className="button button-outline" to="/admin/blog"><Plus size={16} aria-hidden="true" />{copy.collections.blog}</Link><Link className="button button-outline" to="/admin/team"><Plus size={16} aria-hidden="true" />{copy.collections.team}</Link></div>
        <section className="admin-panel"><div className="admin-panel-heading"><h2>{copy.recentActivity}</h2><span className="admin-count">{activities.length}</span></div>{activities.length ? <ul className="admin-activity-list">{activities.slice(0, 8).map((activity) => <li className="admin-activity" key={activity.id}><span className={`admin-activity-mark is-${activity.action}`} aria-hidden="true" /><div><span>{activityText(activity.action)}: <strong>{activity.item}</strong></span><time dateTime={activity.at}>{new Intl.DateTimeFormat(i18n.language, { dateStyle:'medium', timeStyle:'short' }).format(new Date(activity.at))}</time></div></li>)}</ul> : <AdminEmptyState>{copy.emptyActivity}</AdminEmptyState>}</section>
      </div>
      <aside className="admin-dashboard-aside"><section className="admin-panel"><div className="admin-panel-heading"><h2>{copy.analyticsTitle}</h2></div><p className="admin-chart-note">{copy.analyticsNote}</p><p className="admin-chart-sample">{copy.analyticsSample}</p><div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={sampleVisits} margin={{ top:8, right:8, left:-20, bottom:0 }}><defs><linearGradient id="adminVisitsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--oa-sage)" stopOpacity={0.3} /><stop offset="95%" stopColor="var(--oa-sage)" stopOpacity={0.03} /></linearGradient></defs><CartesianGrid stroke="var(--oa-hairline)" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill:'var(--oa-stone)', fontSize:11 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill:'var(--oa-stone)', fontSize:11 }} /><Tooltip contentStyle={{ background:'var(--oa-surface)', border:'1px solid var(--oa-hairline)', borderRadius:12, boxShadow:'0 12px 32px -20px rgb(28 27 26 / 40%)', fontSize:12, color:'var(--oa-ink)' }} labelStyle={{ color:'var(--oa-stone)' }} cursor={{ stroke:'var(--oa-silver)' }} /><Area type="monotone" dataKey="visits" stroke="var(--oa-sage)" strokeWidth={2} fill="url(#adminVisitsFill)" /></AreaChart></ResponsiveContainer></div></section><section className="admin-panel admin-pending"><div className="admin-panel-heading"><h2>{copy.pending}</h2><span className="admin-count">{unread + pendingTestimonials}</span></div>{unread > 0 ? <p>{unread} {copy.messageManager.unread.toLowerCase()}</p> : pendingTestimonials === 0 ? <p>{copy.messageManager.empty}</p> : null}{pendingTestimonials > 0 && <p>{pendingTestimonials} {copy.collections.testimonials} · {copy.manager.draft}</p>}<Link to="/admin/messages" className="text-link">{copy.messages}</Link></section></aside>
    </section>
  </main>
}
