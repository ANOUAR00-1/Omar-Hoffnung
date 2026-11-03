import { Link, NavLink, Outlet } from 'react-router-dom'
import { BookOpenText, ChartNoAxesCombined, FileText, GraduationCap, Images, LayoutTemplate, LogOut, MessageSquare, Settings, Users, UsersRound } from 'lucide-react'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useAdminSession } from '../../store/adminSession'

export function AdminLayout() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale)
  const email = useAdminSession((state) => state.email)
  const mode = useAdminSession((state) => state.mode)
  const signOut = useAdminSession((state) => state.signOut)
  const nav = [
    { to:'/admin', label:copy.dashboard, icon:ChartNoAxesCombined, end:true },
    { to:'/admin/landing', label:copy.landing.title, icon:LayoutTemplate },
    { to:'/admin/courses', label:copy.collections.courses, icon:GraduationCap },
    { to:'/admin/stories', label:copy.collections.stories, icon:BookOpenText },
    { to:'/admin/team', label:copy.collections.team, icon:UsersRound },
    { to:'/admin/blog', label:copy.collections.blog, icon:FileText },
    { to:'/admin/testimonials', label:copy.collections.testimonials, icon:Users },
    { to:'/admin/media', label:copy.media, icon:Images },
    { to:'/admin/messages', label:copy.messages, icon:MessageSquare },
    { to:'/admin/settings', label:copy.settings, icon:Settings },
  ]

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link to="/" className="brand admin-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>{copy.brand}</strong><small>{copy.admin}</small></span></Link>
      <nav aria-label={copy.admin}>{nav.map(({ to, label, icon:Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'active' : ''}><Icon size={17} aria-hidden="true" /><span>{label}</span></NavLink>)}</nav>
      <Link className="admin-back" to="/"><LogOut size={17} aria-hidden="true" />{copy.backToSite}</Link>
    </aside>
    <section className="admin-content">
      <header className="admin-topbar"><span className="admin-mode-label">{mode === 'server' ? copy.login.serverBadge : copy.login.demoBadge}</span><span className="admin-user-email">{email}</span><button className="button button-outline admin-logout" type="button" onClick={() => void signOut()}><LogOut size={16} />{copy.logout}</button></header>
      <Outlet />
    </section>
  </div>
}
