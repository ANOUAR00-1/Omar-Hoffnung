import { ArrowRight, BookOpenText, FileText, GraduationCap, History, LayoutTemplate, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useAdminContent } from '../../store/adminContent'
import { AdminEmptyState } from '../../components/admin/AdminPrimitives'

export function AdminDashboardPage() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale)
  const courses = useAdminContent((state) => state.records.courses)
  const team = useAdminContent((state) => state.records.team)
  const testimonials = useAdminContent((state) => state.records.testimonials)
  const posts = useAdminContent((state) => state.blogPosts)
  const activities = useAdminContent((state) => state.activities)
  const pendingTestimonials = testimonials.filter((testimonial) => testimonial.status === 'draft').length
  const sampleVisits = [12, 18, 15, 23, 19, 28, 24].map((visits, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    return { day:new Intl.DateTimeFormat(locale, { weekday:'short' }).format(date), visits }
  })
  const stats = [
    { label:copy.stats.courses,value:courses.length,icon:BookOpenText },
    { label:copy.stats.posts,value:posts.length,icon:FileText },
    { label:copy.stats.team,value:team.length,icon:UsersRound },
  ]
  const quickActions = [
    { to:'/admin/pages',label:copy.pages.title,hint:copy.quickHints.pages,icon:LayoutTemplate,primary:true },
    { to:'/admin/courses',label:copy.collections.courses,hint:copy.quickHints.courses,icon:GraduationCap },
    { to:'/admin/blog',label:copy.collections.blog,hint:copy.quickHints.blog,icon:FileText },
    { to:'/admin/team',label:copy.collections.team,hint:copy.quickHints.team,icon:UsersRound },
  ]
  const activityText = (action: string) => action === 'created' ? copy.manager.created : action === 'deleted' ? copy.manager.removed : copy.manager.updated

  return <main className="admin-page">
    <div className="admin-header-row">
      <div>
        <h1 className="admin-header-title">{copy.dashboardTitle}</h1>
        <p className="admin-header-desc">{copy.dashboardIntro}</p>
      </div>
    </div>
    <section className="admin-grid admin-stats" aria-label={copy.dashboard}>
      {stats.map(({ label, value, icon:Icon }) => <article className="admin-stat" key={label}><span className="admin-stat-label"><Icon size={17} aria-hidden="true" />{label}</span><strong className="admin-stat-value">{value}</strong><small className="admin-stat-note" /></article>)}
    </section>
    <section className="admin-split">
      <div><div className="admin-panel-heading"><h2>{copy.quickActions}</h2></div><div className="admin-grid admin-quick-actions">{quickActions.map(({ to, label, hint, icon:Icon, primary }) => <Link key={to} to={to} className={primary ? 'admin-quick-tile admin-quick-tile--primary' : 'admin-quick-tile'}><span className="admin-quick-head"><span className="admin-quick-icon"><Icon size={17} aria-hidden="true" /></span><ArrowRight className="admin-quick-arrow admin-arrow" size={15} aria-hidden="true" /></span><span className="admin-quick-label">{label}</span><span className="admin-quick-hint">{hint}</span></Link>)}</div>
        <section className="admin-panel admin-activity-panel"><div className="admin-panel-heading"><h2>{copy.recentActivity}</h2><span className="admin-count">{activities.length}</span></div>{activities.length ? <ul className="admin-activity-list">{activities.slice(0, 6).map((activity) => <li className="admin-activity" key={activity.id}><span className={`admin-activity-mark is-${activity.action}`} aria-hidden="true" /><div><span>{activityText(activity.action)}: <strong>{activity.item}</strong></span><time dateTime={activity.at}>{new Intl.DateTimeFormat(locale, { dateStyle:'medium', timeStyle:'short' }).format(new Date(activity.at))}</time></div></li>)}</ul> : <AdminEmptyState icon={History} action={<Link to="/admin/pages" className="text-link">{copy.pages.title}</Link>}>{copy.emptyActivity}</AdminEmptyState>}</section>
      </div>
      <aside className="admin-dashboard-aside"><section className="admin-panel"><div className="admin-panel-heading"><h2>{copy.analyticsTitle}</h2></div><p className="admin-chart-note">{copy.analyticsNote}</p><p className="admin-chart-sample">{copy.analyticsSample}</p><div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={sampleVisits} margin={{ top:8, right:8, left:-20, bottom:0 }}><defs><linearGradient id="adminVisitsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--oa-sage)" stopOpacity={0.3} /><stop offset="95%" stopColor="var(--oa-sage)" stopOpacity={0.03} /></linearGradient></defs><CartesianGrid stroke="var(--oa-hairline)" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill:'var(--oa-stone)', fontSize:11 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill:'var(--oa-stone)', fontSize:11 }} /><Tooltip contentStyle={{ background:'var(--oa-surface)', border:'1px solid var(--oa-hairline)', borderRadius:12, boxShadow:'0 12px 32px -20px rgb(28 27 26 / 40%)', fontSize:12, color:'var(--oa-ink)' }} labelStyle={{ color:'var(--oa-stone)' }} cursor={{ stroke:'var(--oa-silver)' }} /><Area type="monotone" dataKey="visits" stroke="var(--oa-sage)" strokeWidth={2} fill="url(#adminVisitsFill)" /></AreaChart></ResponsiveContainer></div></section><section className="admin-panel admin-pending"><div className="admin-panel-heading"><h2>{copy.pending}</h2><span className="admin-count">{pendingTestimonials}</span></div>{pendingTestimonials > 0 ? <p>{pendingTestimonials} {copy.collections.testimonials} · {copy.manager.draft}</p> : <p>{copy.pendingEmpty}</p>}</section></aside>
    </section>
  </main>
}
